// Contact form backend (runs on the server, never in the browser).
//
// The visitor's message is emailed to you through Resend (https://resend.com).
// Two secret settings are needed — set them in Netlify (Site configuration → Environment variables),
// or in a local ".env" file when testing on your own PC. They are NEVER put in the website code:
//
//   RESEND_API_KEY     your Resend API key (starts with "re_")
//   CONTACT_TO_EMAIL   the inbox that should receive messages, e.g. winxsolutions7075@gmail.com
//   CONTACT_FROM       (optional) the sending ADDRESS, once you verify your own domain in Resend, e.g.
//                      contact@yourdomain.com. Default: onboarding@resend.dev

const LIMITS = { name: 80, email: 120, subject: 150, message: 4000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

// Remove line breaks so a visitor can't inject extra email headers.
const oneLine = s => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();

export default async function handler(req) {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method_not_allowed' });

  let data;
  try { data = await req.json(); } catch { return json(400, { ok: false, error: 'bad_request' }); }

  // Spam trap: real visitors never see or fill the hidden "company" field.
  if (data.company) return json(200, { ok: true });

  const name = oneLine(data.name);
  const email = oneLine(data.email);
  const subject = oneLine(data.subject);
  const message = String(data.message ?? '').trim();

  const fields = {};
  if (!name) fields.name = 'Please enter your name.';
  else if (name.length > LIMITS.name) fields.name = 'That name is too long.';
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) fields.email = 'Please enter a valid email address.';
  if (!subject) fields.subject = 'Please enter a subject.';
  else if (subject.length > LIMITS.subject) fields.subject = 'That subject is too long.';
  if (message.length < 10) fields.message = 'Please write a little more (at least 10 characters).';
  else if (message.length > LIMITS.message) fields.message = 'That message is too long.';
  if (Object.keys(fields).length) return json(400, { ok: false, error: 'invalid', fields });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error('[contact] Email is not configured: RESEND_API_KEY and/or CONTACT_TO_EMAIL is missing.');
    return json(503, { ok: false, error: 'not_configured' });
  }

  // How the email looks in your inbox:
  //   From:     the visitor's NAME (on the sending address below)
  //   Reply-To: the visitor's EMAIL — pressing Reply in Gmail writes to them
  //   Subject:  exactly what the visitor typed
  //   Body:     only their message
  // The sending address has to belong to a domain verified with Resend (the free test address is
  // onboarding@resend.dev). Mail that claims to come from someone else's address is rejected or sent
  // to spam, so the visitor's own address can only go in Reply-To.
  const configured = process.env.CONTACT_FROM || '';
  const fromAddress = configured.match(/<([^>]+)>/)?.[1] || configured || 'onboarding@resend.dev';
  const displayName = name.replace(/[<>",;:@\\()[\]]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Website visitor';

  let res;
  try {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `${displayName} <${fromAddress}>`,
        to: [to],
        reply_to: email,
        subject,
        text: `${message}\n`,
        // A unique ID on every email stops Gmail from stacking messages that share a subject and sender
        // into one conversation (they would otherwise all come from onboarding@resend.dev).
        headers: { 'X-Entity-Ref-ID': globalThis.crypto.randomUUID() },
      }),
    });
  } catch (err) {
    console.error('[contact] Could not reach Resend:', err.message);
    return json(502, { ok: false, error: 'send_failed' });
  }

  if (!res.ok) {
    // The provider's reason (for example "invalid API key" or "you can only send to your own email")
    // goes to the server log only — never back to the visitor.
    console.error(`[contact] Resend rejected the email (HTTP ${res.status}):`, await res.text().catch(() => ''));
    return json(502, { ok: false, error: 'send_failed' });
  }
  return json(200, { ok: true });
}

export const config = { path: '/api/contact' };

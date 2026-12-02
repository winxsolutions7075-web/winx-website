// Admin login, step 2 of 2: GitHub sends the visitor back here after they sign in.
//
// This function:
//   1. checks the login really started on this site (the "state" check),
//   2. swaps GitHub's one-time code for an access token (using the secret kept in Netlify),
//   3. checks WHO signed in — only the GitHub accounts listed below are let through,
//   4. hands the token to the admin panel window, which then edits your repository.
//
// Secret settings in Netlify → Environment variables:
//   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET   from your GitHub OAuth App
//   ADMIN_GITHUB_USERS   (optional) comma-separated GitHub usernames allowed to log in.
//                        Default: winxsolutions7075-web

const allowedUsers = () =>
  (process.env.ADMIN_GITHUB_USERS || 'winxsolutions7075-web')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Safe to place inside a <script>: JSON text with "<" escaped so it can never close the tag.
const inScript = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

const CLEAR_COOKIE = 'wx_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=0';

// A tiny page that passes the result to the admin window that opened this popup, then closes itself.
function popup(status, content, visibleText, origin, httpStatus = 200) {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const html = `<!doctype html><meta charset="utf-8"><title>WinX admin login</title>
<body style="font-family:system-ui;padding:32px;max-width:520px"><p>${escapeHtml(visibleText)}</p>
<script>
(function () {
  var message = ${inScript(message)};
  var origin = ${inScript(origin)};
  function receive(e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(message, origin);
    window.removeEventListener('message', receive, false);
    setTimeout(function () { window.close(); }, 400);
  }
  window.addEventListener('message', receive, false);
  if (window.opener) window.opener.postMessage('authorizing:github', origin);
})();
</script>`;
  return new Response(html, {
    status: httpStatus,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': CLEAR_COOKIE },
  });
}

export default async function handler(req) {
  const url = new URL(req.url);
  const origin = url.origin;
  const fail = (text, httpStatus = 400) => popup('error', { message: text }, text, origin, httpStatus);

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) return fail('The admin login is not set up yet.', 503);

  if (url.searchParams.get('error')) return fail('GitHub sign-in was cancelled. Close this window and try again.');

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = (req.headers.get('cookie') || '').match(/(?:^|;\s*)wx_oauth_state=([^;]+)/)?.[1];
  if (!code || !state || !cookieState || state !== cookieState) {
    return fail('This login link expired or did not start on this site. Close this window and try again.');
  }

  // 1) code -> access token
  let token;
  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: `${origin}/api/callback` }),
    });
    const data = await res.json();
    token = data.access_token;
    if (!token) {
      console.error('[callback] GitHub did not return a token:', data.error, data.error_description);
      return fail('GitHub did not accept the login. Close this window and try again.');
    }
  } catch (err) {
    console.error('[callback] Could not reach GitHub:', err.message);
    return fail('Could not reach GitHub. Please try again in a moment.', 502);
  }

  // 2) who is this? Only the listed accounts may use the admin panel.
  try {
    const res = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'winx-admin-login' },
    });
    const user = await res.json();
    if (!res.ok || !user.login) throw new Error(`GitHub /user returned ${res.status}`);
    if (!allowedUsers().includes(String(user.login).toLowerCase())) {
      console.warn(`[callback] Blocked login from GitHub user "${user.login}" (not in the allowed list).`);
      return fail('This GitHub account is not allowed to use the admin panel.', 403);
    }
  } catch (err) {
    console.error('[callback] Could not check the GitHub user:', err.message);
    return fail('Could not verify your GitHub account. Please try again.', 502);
  }

  return popup('success', { token, provider: 'github' }, 'Signed in. This window will close by itself.', origin);
}

export const config = { path: '/api/callback' };

// Admin login, step 1 of 2: send the visitor to GitHub to sign in.
//
// The admin panel (/admin) edits the website by saving changes to your GitHub repository, so it needs a
// GitHub sign-in. This function starts that sign-in. /api/callback (callback.mjs) finishes it.
//
// Needs two secret settings in Netlify → Environment variables (never put these in the website code):
//   GITHUB_CLIENT_ID       from your GitHub OAuth App
//   GITHUB_CLIENT_SECRET   from your GitHub OAuth App

const page = (text) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><title>WinX admin</title><body style="font-family:system-ui;padding:32px;max-width:520px"><p>${text}</p>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );

export default async function handler(req) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId || !process.env.GITHUB_CLIENT_SECRET) {
    console.error('[auth] GITHUB_CLIENT_ID and/or GITHUB_CLIENT_SECRET is missing.');
    return page('The admin login is not set up yet. (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET are missing in Netlify.)');
  }

  const origin = new URL(req.url).origin;
  const state = globalThis.crypto.randomUUID(); // checked again on the way back, so nobody can forge a login

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${origin}/api/callback`,
    scope: process.env.GITHUB_SCOPE || 'public_repo,read:user',
    state,
    allow_signup: 'false',
  });

  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params}`,
      'Set-Cookie': `wx_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600`,
      'Cache-Control': 'no-store',
    },
  });
}

export const config = { path: '/api/auth' };

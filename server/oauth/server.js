// Minimal GitHub OAuth helper for Decap CMS. nginx proxies /auth and /callback here.
// Needs a GitHub OAuth app owned by Simsarul:
//   Homepage URL:               https://admin.simsarulhaq.com
//   Authorization callback URL: https://admin.simsarulhaq.com/callback
import http from 'node:http';
import crypto from 'node:crypto';

const { PORT = '3002', HOST = '127.0.0.1', GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, ORIGIN = 'https://admin.simsarulhaq.com' } = process.env;
if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) { console.error('Missing GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET'); process.exit(1); }

const secure = ORIGIN.startsWith('https') ? '; Secure' : '';
const cookie = (name, state) => `${name}=${state}; HttpOnly; SameSite=Lax; Path=/; Max-Age=600${secure}`;
const getCookie = (req, name) => (req.headers.cookie ?? '').split(/;\s*/).map((c) => c.split('=')).find(([k]) => k === name)?.[1];

// Decap's popup handshake: announce, wait for the admin window to answer, then post the token back.
const page = (status, content) => `<!doctype html><meta charset="utf-8"><title>Signing in…</title><script>
(function () {
  var origin = ${JSON.stringify(ORIGIN)};
  function receive(e) {
    if (e.origin !== origin) return;
    window.opener.postMessage('authorization:github:${status}:' + ${JSON.stringify(JSON.stringify(content)).replace(/</g, '\\u003c')}, e.origin);
    window.removeEventListener('message', receive, false);
    window.close();
  }
  window.addEventListener('message', receive, false);
  window.opener.postMessage('authorizing:github', origin);
})();
</script>`;

http.createServer(async (req, res) => {
  const url = new URL(req.url, ORIGIN);

  if (url.pathname === '/auth') {
    const state = crypto.randomBytes(16).toString('hex');
    const target = new URL('https://github.com/login/oauth/authorize');
    target.search = new URLSearchParams({
      client_id: GITHUB_CLIENT_ID, redirect_uri: `${ORIGIN}/callback`, scope: 'repo,user', state,
    }).toString();
    res.writeHead(302, { Location: target.href, 'Set-Cookie': cookie('oauth_state', state) });
    return res.end();
  }

  if (url.pathname === '/callback') {
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (!code || !state || state !== getCookie(req, 'oauth_state')) {
      res.writeHead(400); return res.end(page('error', { message: 'Sign-in could not be verified. Please try again.' }));
    }
    try {
      const r = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ client_id: GITHUB_CLIENT_ID, client_secret: GITHUB_CLIENT_SECRET, code, redirect_uri: `${ORIGIN}/callback` }),
      });
      const data = await r.json();
      if (!data.access_token) throw new Error(data.error ?? 'no token');
      res.writeHead(200, { 'Set-Cookie': cookie('oauth_state', 'deleted') + '; Expires=Thu, 01 Jan 1970 00:00:00 GMT' });
      return res.end(page('success', { token: data.access_token, provider: 'github' }));
    } catch (e) {
      console.error('OAuth error:', e.message);
      res.writeHead(502); return res.end(page('error', { message: 'GitHub sign-in failed.' }));
    }
  }

  res.writeHead(404); res.end('Not found');
}).listen(Number(PORT), HOST, () => console.log(`decap-oauth listening on ${HOST}:${PORT}`));

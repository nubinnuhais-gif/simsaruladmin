import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import http from 'node:http';

// Development only: forwards /api/admin/* to the local sign-in service (3002) and other /api/* calls to the
// local contact service (3001). On the live server nginx does this.
function forwardApi(req, res, next) {
  if (!req.url?.startsWith('/api/')) return next();
  const port = req.url.startsWith('/api/admin/') ? 3002 : 3001;
  const upstream = http.request(
    { host: '127.0.0.1', port, path: req.url, method: req.method, headers: req.headers },
    (r) => { res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res); },
  );
  upstream.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: `The local service on port ${port} is not running.` }));
  });
  req.pipe(upstream);
}
let devServer;
const devApiProxy = {
  name: 'dev-api-proxy',
  hooks: {
    'astro:server:setup': ({ server }) => { devServer = server; },
    // Added once the server is up, so it sits ahead of Astro's own page handling (which would answer 404 first).
    'astro:server:start': () => { devServer?.middlewares.stack.unshift({ route: '', handle: forwardApi }); },
  },
};

export default defineConfig({
  site: 'https://www.simsarulhaq.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/admin/') && !page.includes('/404') }),
    devApiProxy,
  ],
  vite: {
    // Never inline scripts: the production Content-Security-Policy is script-src 'self'.
    build: { assetsInlineLimit: 0 },
  },
});

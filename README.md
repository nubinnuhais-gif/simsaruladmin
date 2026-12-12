# simsarulhaq.com

Static portfolio built with [Astro](https://astro.build), edited through a Decap CMS admin at `https://admin.simsarulhaq.com`, served by nginx on the VPS.

```
src/content/work/      one .md per project (list at /projects/, one page each) (the content model is in src/content.config.ts)
src/content/blog/      one .md per blog post (list at /blog/, one page each; drafts are left out of the build)
src/content/pages/     home, about, contact, testimonials, settings (JSON)
src/content/creative/  film, photography, illustration, rosebud (JSON)
src/assets/uploads/    images uploaded through the admin (optimised at build time)
src/styles/            tokens.css, base.css, components.css
public/admin/          Decap CMS (index.html, config.yml, preview.js), served at the root of admin.simsarulhaq.com
server/contact/        POST /api/contact -> email over SMTP (Node, port 3001)
server/admin-auth/     email + password sign-in for the admin (Node, port 3002)
server/oauth/          old GitHub sign-in helper, no longer used (safe to delete, with deploy/decap-oauth.service)
deploy/                nginx config, systemd units
.github/workflows/     deploy.yml (build + upload + switch + smoke test + auto-rollback)
```

All page copy lives in `src/content/`. Templates contain no hard-coded text from the content brief.

## Run locally

Needs Node 22.23+ (tested on Node 24).

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # type-checks content + templates, then builds to dist/
npm run preview      # serve dist/ locally
```

Edit content in the browser against your local files (no GitHub needed):

```bash
npm run cms          # starts decap-server on :8081
npm run admin:auth   # starts the sign-in service on :3002, reading server/admin-auth/.env (LOCAL_MODE=1)
# then open http://localhost:4321/admin/index.html and sign in
# no .env yet? run `npm run admin:password` and put its two lines plus LOCAL_MODE=1 in server/admin-auth/.env
```

The contact form posts to `/api/contact`; `npm run dev` proxies that to `127.0.0.1:3001`. To test it,
run `server/contact` with the variables from `server/contact/.env.example`.

## Deploy

Push to `main`. GitHub Actions builds, uploads `dist/` to `/var/www/simsarulhaq.com/releases/<timestamp>/`,
switches the `current` symlink, runs a smoke test (`/`, `/projects/`, `/blog/`, `/sitemap-index.xml` = 200, a missing URL = 404)
and **rolls back automatically** if it fails. The last five releases are kept.
Repository secrets: `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`.

### Manual rollback

```bash
ssh deploy@VPS
cd /var/www/simsarulhaq.com && ls -1t releases       # pick the previous folder
ln -sfn releases/<previous> current.new && mv -T current.new current
```

## One-time server setup

1. Back up the current site (`/var/www/simsarulhaq`) and `/etc/nginx` before changing anything.
2. `sudo apt update && sudo apt upgrade`; enable `unattended-upgrades`.
3. Create a `deploy` user with **no sudo**, owning `/var/www/simsarulhaq.com`; add the GitHub Actions public key to `~deploy/.ssh/authorized_keys`.
4. SSH: key login only (`PasswordAuthentication no`, `PermitRootLogin no`). Confirm a key login works **before** closing the password route.
5. Firewall: `ufw allow 22,80,443/tcp && ufw enable`; install `fail2ban`.
6. TLS is already issued by certbot for `simsarulhaq.com` and `www`; confirm `systemctl list-timers | grep certbot`.
   For the admin: add a DNS `A` record `admin` pointing to the VPS, then `sudo certbot certonly --nginx -d admin.simsarulhaq.com`.
7. nginx: copy `deploy/security-headers.conf` and `deploy/security-headers-admin.conf` to `/etc/nginx/snippets/`
   as `simsarulhaq-security.conf` and `simsarulhaq-security-admin.conf`; add the `limit_req_zone` line from the top of
   `deploy/nginx-simsarulhaq.com.conf` to the `http` block; install that file as the site config; `nginx -t && systemctl reload nginx`.
8. Contact service: install Node LTS, copy `server/contact` to `/opt/contact-api`, `npm ci --omit=dev`, create
   `/etc/contact-api.env` (mode 600) from `.env.example`, install `deploy/contact-api.service`, `systemctl enable --now contact-api`.
9. Admin sign-in (email and password):
   - On GitHub, create a **fine-grained personal access token** limited to this repository with
     **Contents: Read and write**, and set `repo:` in `public/admin/config.yml`.
   - Run `npm run admin:password` to choose the admin email and password; it prints `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH`.
   - Copy `server/admin-auth` to `/opt/admin-auth`, create `/etc/admin-auth.env` (mode 600) from `.env.example` with those
     two lines and `GITHUB_TOKEN`, install `deploy/admin-auth.service`, `systemctl enable --now admin-auth`.
   - Anyone who knows the email and password can edit the site, so use a long unique password. After sign-in the
     browser holds the GitHub token (that is how the content manager saves), so it must stay limited to this one repository.
     To lock everyone out, revoke the token on GitHub.
10. First release: build locally or via Actions, upload to `releases/<timestamp>/`, point `current` at it, switch nginx `root`
    (already `/var/www/simsarulhaq.com/current` in the config). Keep `/var/www/simsarulhaq` for 30 days.

## Notes

- `build.assetsInlineLimit: 0` in `astro.config.mjs` keeps scripts external so the production CSP can stay `script-src 'self'`.
- `npm run build` regenerates `public/admin/preview.css` from `src/styles/` so the editor preview matches the site.
- Required fields are enforced at build time by the Zod schema in `src/content.config.ts`; `featured` is capped at three on Home in code.

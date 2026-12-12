// POST /api/contact -> one email to the site owner over authenticated SMTP.
// Stores nothing on disk and never logs message bodies.
import http from 'node:http';
import nodemailer from 'nodemailer';

const {
  PORT = '3001', HOST = '127.0.0.1',
  SMTP_HOST, SMTP_PORT = '587', SMTP_SECURE = 'false', SMTP_USER, SMTP_PASS,
  CONTACT_TO, CONTACT_FROM,
} = process.env;

for (const [k, v] of Object.entries({ SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACT_TO })) {
  if (!v) { console.error(`Missing environment variable ${k}`); process.exit(1); }
}

const transport = nodemailer.createTransport({
  host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_SECURE === 'true',
  auth: { user: SMTP_USER, pass: SMTP_PASS },
});

// Defence in depth behind nginx's limit_req: 5 messages per IP per 10 minutes.
const hits = new Map();
const limited = (ip) => {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  list.push(now); hits.set(ip, list);
  return list.length > 5;
};
setInterval(() => { const cut = Date.now() - 10 * 60 * 1000; for (const [k, v] of hits) if (!v.some((t) => t > cut)) hits.delete(k); }, 60_000).unref();

const clean = (s, max) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
const emailOk = (s) => /^[^@\s]{1,64}@[^@\s]{1,255}\.[^@\s]{2,}$/.test(s);

const send = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

const server = http.createServer(async (req, res) => {
  if (req.url !== '/api/contact') return send(res, 404, { error: 'Not found' });
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  const ip = String(req.headers['x-real-ip'] ?? req.socket.remoteAddress);
  if (limited(ip)) return send(res, 429, { error: 'Too many messages. Please try again later.' });

  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20_000) return send(res, 413, { error: 'Message too large.' });
  }
  let body;
  try { body = JSON.parse(raw); } catch { return send(res, 400, { error: 'Invalid request.' }); }

  if (body.website) return send(res, 400, { error: 'Rejected.' }); // honeypot

  const name = clean(body.name, 120);
  const email = clean(body.email, 320);
  const company = clean(body.company, 160);
  const message = String(body.message ?? '').trim().slice(0, 5000);
  if (!name || !emailOk(email) || message.length < 2) return send(res, 400, { error: 'Please complete all required fields.' });

  try {
    await transport.sendMail({
      from: CONTACT_FROM || SMTP_USER,
      to: CONTACT_TO,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `New message from ${name}${company ? ` (${company})` : ''}`,
      text: `Name: ${name}\nEmail: ${email}\nCompany: ${company || '-'}\n\n${message}\n`,
    });
    return send(res, 200, { ok: true });
  } catch (err) {
    console.error('SMTP error:', err.code ?? err.message); // never log the message body
    return send(res, 502, { error: 'Could not send the message.' });
  }
});

server.listen(Number(PORT), HOST, () => console.log(`contact-api listening on ${HOST}:${PORT}`));

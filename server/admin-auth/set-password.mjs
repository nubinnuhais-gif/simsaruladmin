// Creates the admin login. Run:  npm run admin:password
// It asks for the email and a password, then prints the two lines to put in the env file.
// The password itself is never stored, only a one-way hash of it.
import crypto from 'node:crypto';
import readline from 'node:readline/promises';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const email = (process.argv[2] ?? await rl.question('Admin email: ')).trim();
const password = process.argv[3] ?? await rl.question('Password (at least 12 characters): ');
rl.close();
if (!email.includes('@')) { console.error('That does not look like an email address.'); process.exit(1); }
if (password.length < 12) { console.error('Use at least 12 characters.'); process.exit(1); }

const salt = crypto.randomBytes(16);
const hash = crypto.scryptSync(password, salt, 64);
console.log(`\nADMIN_EMAIL=${email}\nADMIN_PASSWORD_HASH=${salt.toString('hex')}:${hash.toString('hex')}`);

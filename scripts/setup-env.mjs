// Creates .env from .env.example with a random NEXTAUTH_SECRET and ADMIN_PASSWORD.
// Never overwrites an existing .env.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

if (existsSync('.env')) {
  console.log('.env already exists, leaving it alone.');
  process.exit(0);
}
const secret = randomBytes(32).toString('base64');
const password = randomBytes(12).toString('base64url');
const env = readFileSync('.env.example', 'utf8')
  .replace('NEXTAUTH_SECRET=""', `NEXTAUTH_SECRET="${secret}"`)
  .replace('ADMIN_PASSWORD=""', `ADMIN_PASSWORD="${password}"`);
writeFileSync('.env', env, { mode: 0o600 });
console.log('Created .env (admin password is in ADMIN_PASSWORD).');

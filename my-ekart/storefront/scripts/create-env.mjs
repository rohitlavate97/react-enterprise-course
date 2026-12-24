// Creates .env.local with a fresh random SESSION_SECRET, once.
// Usage: npm run setup
import { randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

if (existsSync('.env.local')) {
  console.log('.env.local already exists; leaving it unchanged.');
} else {
  copyFileSync('.env.example', '.env.local');
  const secret = randomBytes(32).toString('base64');
  writeFileSync(
    '.env.local',
    readFileSync('.env.local', 'utf8').replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET=${secret}`),
  );
  console.log('Created .env.local with a new SESSION_SECRET.');
}

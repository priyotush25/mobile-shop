import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run encode-key -- path/to/serviceAccountKey.json');
  process.exit(1);
}
console.log(`FIREBASE_SERVICE_ACCOUNT_BASE64=${readFileSync(file).toString('base64')}`);

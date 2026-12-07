import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_SECRET', 'FIREBASE_SERVICE_ACCOUNT_BASE64'];

export function checkEnv() {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`Missing in server/.env: ${missing.join(', ')}`);
    process.exit(1);
  }
}

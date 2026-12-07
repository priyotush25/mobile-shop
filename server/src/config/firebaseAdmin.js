import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export function initFirebase() {
  const json = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8');
  initializeApp({ credential: cert(JSON.parse(json)) });
}

export const firebaseAuth = () => getAuth();

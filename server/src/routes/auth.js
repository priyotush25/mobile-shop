import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { firebaseAuth } from '../config/firebaseAdmin.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const publicUser = (u) => ({ id: u._id, email: u.email, name: u.name, role: u.role });

// Exchange a Firebase ID token for the shop's own JWT
router.post('/firebase', async (req, res) => {
  let decoded;
  try {
    decoded = await firebaseAuth().verifyIdToken(String(req.body?.idToken || ''));
  } catch {
    return res.status(401).json({ message: 'Invalid Firebase token' });
  }
  if (!decoded.email) return res.status(400).json({ message: 'An email account is required' });

  const email = decoded.email.toLowerCase();
  const name = String(decoded.name || req.body.name || '').slice(0, 80);
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

  const update = { $set: { email }, $setOnInsert: { uid: decoded.uid } };
  if (name) update.$set.name = name;
  // Verified email only, so nobody can claim the admin address by signing up first
  if (decoded.email_verified && adminEmails.includes(email)) update.$set.role = 'admin';

  const user = await User.findOneAndUpdate({ uid: decoded.uid }, update, {
    new: true, upsert: true, setDefaultsOnInsert: true,
  });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
  res.json({ token, user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => res.json(publicUser(req.user)));

export default router;

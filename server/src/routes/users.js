import { Router } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

const validPin = (pin) => typeof pin === 'string' && /^\d{6}$/.test(pin);

router.get('/', async (req, res) => res.json(await User.find().sort({ createdAt: -1 })));

router.get('/pin', async (req, res) => {
  const me = await User.findById(req.user._id).select('+pinHash');
  res.json({ hasPin: Boolean(me.pinHash) });
});

// Set the security PIN once
router.post('/pin', async (req, res) => {
  const { pin } = req.body || {};
  if (!validPin(pin)) return res.status(400).json({ message: 'PIN must be 6 digits' });
  const pinHash = await bcrypt.hash(pin, 12);
  const result = await User.updateOne({ _id: req.user._id, pinHash: null }, { pinHash });
  if (!result.modifiedCount) return res.status(409).json({ message: 'PIN is already set' });
  res.status(201).json({ message: 'PIN saved' });
});

// Changing a role needs the admin's PIN
router.patch('/:id/role', async (req, res) => {
  const { role, pin } = req.body || {};
  if (!['user', 'moderator', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
  if (req.params.id === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot change your own role' });
  }

  const me = await User.findById(req.user._id).select('+pinHash +pinFails +pinLockedUntil');
  if (!me.pinHash) return res.status(400).json({ message: 'Set your security PIN first' });
  if (me.pinLockedUntil > new Date()) {
    return res.status(429).json({ message: 'Too many wrong PINs. Try again in 15 minutes' });
  }
  if (!validPin(pin) || !(await bcrypt.compare(pin, me.pinHash))) {
    const updated = await User.findByIdAndUpdate(me._id, { $inc: { pinFails: 1 } }, { new: true })
      .select('+pinFails');
    if (updated.pinFails >= 5) {
      await User.updateOne({ _id: me._id }, { pinFails: 0, pinLockedUntil: new Date(Date.now() + 15 * 60e3) });
    }
    return res.status(403).json({ message: 'Wrong PIN' });
  }
  await User.updateOne({ _id: me._id }, { pinFails: 0 });

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

export default router;

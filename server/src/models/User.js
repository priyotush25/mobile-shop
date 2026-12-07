import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true },
    email: { type: String, required: true, lowercase: true },
    name: { type: String, default: '', maxlength: 80 },
    role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
    // bcrypt hash of the admin security PIN, never returned by default
    pinHash: { type: String, select: false },
    pinFails: { type: Number, default: 0, select: false },
    pinLockedUntil: { type: Date, select: false },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);

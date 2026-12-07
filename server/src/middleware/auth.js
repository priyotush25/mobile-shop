import jwt from 'jsonwebtoken';
import User from '../models/User.js';

async function readUser(req) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return null;
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    // Role is read from the database, so role changes apply immediately
    return await User.findById(id);
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') return null;
    throw err;
  }
}

export async function requireAuth(req, res, next) {
  req.user = await readUser(req);
  if (!req.user) return res.status(401).json({ message: 'Please log in' });
  next();
}

export async function optionalAuth(req, res, next) {
  req.user = await readUser(req);
  next();
}

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Permission denied' });

export const isStaff = (user) => ['admin', 'moderator'].includes(user?.role);

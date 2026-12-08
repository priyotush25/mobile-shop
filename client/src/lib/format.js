// Change currency here
export const money = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
export const compact = (n) =>
  new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(n || 0));
export const formatDate = (d, withTime = false) =>
  new Date(d).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', ...(withTime && { hour: '2-digit', minute: '2-digit' }),
  });
export const shortId = (id) => `#${String(id).slice(-6).toUpperCase()}`;

export const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
export const STATUS_COLOR = {
  pending: '#f59e0b', confirmed: '#6366f1', shipped: '#0ea5e9', delivered: '#10b981', cancelled: '#ef4444',
};

export const authError = (err) =>
  ({
    'auth/invalid-credential': 'Wrong email or password',
    'auth/email-already-in-use': 'This email already has an account',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/invalid-email': 'Enter a valid email',
    'auth/too-many-requests': 'Too many attempts. Try again later',
    'auth/network-request-failed': 'Network problem. Check your connection',
  })[err.code] || err.message;

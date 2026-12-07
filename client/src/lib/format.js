// Change currency here
export const money = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;

export const authError = (err) =>
  ({
    'auth/invalid-credential': 'Wrong email or password',
    'auth/email-already-in-use': 'This email already has an account',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/invalid-email': 'Enter a valid email',
    'auth/too-many-requests': 'Too many attempts. Try again later',
  })[err.code] || err.message;

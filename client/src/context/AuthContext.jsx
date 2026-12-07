import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendEmailVerification,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth';
import { auth } from '../lib/firebase.js';
import { api, setRefresher } from '../lib/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const needAuth = () => {
  if (!auth) throw new Error('Firebase is not configured. Fill in client/.env');
  return auth;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const [error, setError] = useState('');

  const sync = useCallback(async (name) => {
    const current = auth?.currentUser;
    if (!current) return;
    const idToken = await current.getIdToken(true);
    const data = await api('/auth/firebase', { method: 'POST', body: { idToken, name } });
    if (auth.currentUser?.uid !== current.uid) return; // logged out meanwhile
    localStorage.setItem('token', data.token);
    setUser(data.user);
    setError('');
  }, []);

  useEffect(() => {
    if (!auth) return;
    setRefresher(() => sync());
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        localStorage.removeItem('token');
        setUser(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        await sync();
      } catch (e) {
        setError(`Could not reach the server: ${e.message}`);
      } finally {
        setLoading(false);
      }
    });
  }, [sync]);

  const value = {
    user,
    loading,
    error,
    login: (email, password) => signInWithEmailAndPassword(needAuth(), email, password),
    signup: async (name, email, password) => {
      const { user: created } = await createUserWithEmailAndPassword(needAuth(), email, password);
      await updateProfile(created, { displayName: name });
      await sendEmailVerification(created);
      await sync(name);
    },
    resetPassword: (email) => sendPasswordResetEmail(needAuth(), email),
    logout: () => signOut(needAuth()),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

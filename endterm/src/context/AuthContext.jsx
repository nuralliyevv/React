import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, firebaseEnabled } from '../services/firebase';
const AuthContext = createContext(null);
const demoAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem('ug:accounts') || '{}');
  } catch {
    return {};
  }
};
const hashPassword = async (password) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))),
  )
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('');
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!firebaseEnabled) {
      try {
        const raw = localStorage.getItem('ug:session');
        if (raw) setUser(JSON.parse(raw));
      } finally {
        setLoading(false);
      }
      return;
    }
    return onAuthStateChanged(auth, (next) => {
      setUser(
        next
          ? {
              uid: next.uid,
              email: next.email,
              displayName: next.displayName || next.email?.split('@')[0],
            }
          : null,
      );
      setLoading(false);
    });
  }, []);
  const signup = useCallback(async (name, email, password) => {
    if (firebaseEnabled) {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      setUser({ uid: result.user.uid, email, displayName: name });
    } else {
      const accounts = demoAccounts();
      if (accounts[email]) throw new Error('An account with this email already exists');
      const next = { uid: crypto.randomUUID(), email, displayName: name };
      accounts[email] = { ...next, passwordHash: await hashPassword(password) };
      localStorage.setItem('ug:accounts', JSON.stringify(accounts));
      localStorage.setItem('ug:session', JSON.stringify(next));
      setUser(next);
    }
  }, []);
  const login = useCallback(async (email, password) => {
    if (firebaseEnabled) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      const account = demoAccounts()[email];
      if (!account || account.passwordHash !== (await hashPassword(password)))
        throw new Error('Check your email and password');
      const next = { uid: account.uid, email: account.email, displayName: account.displayName };
      localStorage.setItem('ug:session', JSON.stringify(next));
      setUser(next);
    }
  }, []);
  const logout = useCallback(async () => {
    if (firebaseEnabled) await signOut(auth);
    else localStorage.removeItem('ug:session');
    setUser(null);
  }, []);
  const value = useMemo(
    () => ({ user, loading, signup, login, logout, firebaseEnabled }),
    [user, loading, signup, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  sendPasswordResetEmail, sendEmailVerification, onAuthStateChanged, reload,
} from 'firebase/auth';
import { app } from './firebaseDb';

const a = getAuth(app);
const shape = (u) => (u ? { uid: u.uid, email: u.email, emailVerified: u.emailVerified } : null);

export const firebaseAuth = {
  current: () => shape(a.currentUser),
  onChange: (cb) => onAuthStateChanged(a, (u) => cb(shape(u))),
  async signUp(email, password) {
    const c = await createUserWithEmailAndPassword(a, email, password);
    try { await sendEmailVerification(c.user, { url: window.location.origin + '/login' }); } catch { /* ignore */ }
    return shape(c.user);
  },
  async signIn(email, password) { const c = await signInWithEmailAndPassword(a, email, password); return shape(c.user); },
  signOut: () => signOut(a),
  sendReset: (email) => sendPasswordResetEmail(a, email, { url: window.location.origin + '/login' }),
  async resendVerification() { if (a.currentUser) await sendEmailVerification(a.currentUser, { url: window.location.origin + '/login' }); },
  async refresh() { if (a.currentUser) { await reload(a.currentUser); } return shape(a.currentUser); },
  async idToken() { return a.currentUser ? a.currentUser.getIdToken() : null; },
};


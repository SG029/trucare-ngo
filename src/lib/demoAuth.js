// Demo authentication stored in localStorage. Passwords are stored as SHA-256 hashes.
const KEY = 'trucare-demo-auth-v1';
const SESSION = 'trucare-demo-session';
const subs = new Set();

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (u) => localStorage.setItem(KEY, JSON.stringify(u));
import { sha } from './util';
const err = (code, message) => Object.assign(new Error(message), { code });
const shape = (u) => (u ? { uid: u.uid, email: u.email, emailVerified: u.emailVerified } : null);
function current() {
  const uid = sessionStorage.getItem(SESSION);
  if (!uid) return null;
  const u = Object.values(load()).find((x) => x.uid === uid);
  return shape(u);
}
const emit = () => { const c = current(); subs.forEach((f) => f(c)); };
// Each browser tab keeps its own demo login (sessionStorage), so you can be a teen in one tab
// and a counsellor in another and watch messages arrive in real time.

export const demoAuth = {
  current,
  onChange(cb) { subs.add(cb); setTimeout(() => cb(current()), 0); return () => subs.delete(cb); },
  async createDemoUser(uid, email, password) {
    const users = load();
    users[email.toLowerCase()] = { uid, email: email.toLowerCase(), pw: await sha(password), emailVerified: true };
    save(users);
  },
  async signUp(email, password) {
    const users = load(); const e = email.toLowerCase().trim();
    if (users[e]) throw err('auth/email-already-in-use', 'Email in use');
    if (password.length < 8) throw err('auth/weak-password', 'Weak password');
    const uid = 'u' + Math.random().toString(36).slice(2, 12);
    users[e] = { uid, email: e, pw: await sha(password), emailVerified: true };
    save(users); sessionStorage.setItem(SESSION, uid); emit();
    return shape(users[e]);
  },
  async signIn(email, password) {
    const u = load()[email.toLowerCase().trim()];
    if (!u || u.pw !== (await sha(password))) throw err('auth/invalid-credential', 'Invalid');
    sessionStorage.setItem(SESSION, u.uid); emit();
    return shape(u);
  },
  async signOut() { sessionStorage.removeItem(SESSION); emit(); },
  async sendReset() { /* demo: no email is sent */ },
  async resendVerification() {},
  async refresh() { return current(); },
  async idToken() { return 'demo'; },
  async deleteByUid(uid) {
    const users = load();
    Object.keys(users).forEach((k) => { if (users[k].uid === uid) delete users[k]; });
    save(users);
  },
};

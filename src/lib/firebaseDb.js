// Firestore adapter with the same small API as the demo store.
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore, doc, collection, getDoc, setDoc, addDoc, updateDoc, deleteDoc,
  getDocs, onSnapshot, query, where, orderBy, limit, getCountFromServer,
  increment, arrayUnion, arrayRemove, deleteField,
} from 'firebase/firestore';
import { firebaseConfig } from './config';
import { isOp } from './ops';

export const app = getApps()[0] || initializeApp(firebaseConfig);
export const fs = getFirestore(app);

function conv(data) {
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (isOp(v)) {
      if (v.__op === 'inc') out[k] = increment(v.n);
      else if (v.__op === 'union') out[k] = arrayUnion(...v.v);
      else if (v.__op === 'remove') out[k] = arrayRemove(...v.v);
      else if (v.__op === 'del') out[k] = deleteField();
    } else out[k] = v;
  }
  return out;
}
// setDoc (non-merge) cannot contain update-only sentinels such as deleteField
function convForCreate(data) {
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (isOp(v)) {
      if (v.__op === 'inc') out[k] = v.n;
      else if (v.__op === 'union') out[k] = v.v;
      else if (v.__op === 'remove') out[k] = [];
    } else out[k] = v;
  }
  return out;
}

function buildQuery(col, q = {}) {
  const parts = [];
  (q.where || []).forEach(([f, o, v]) => parts.push(where(f, o, v)));
  if (q.orderBy) parts.push(orderBy(q.orderBy[0], q.orderBy[1] || 'asc'));
  if (q.limit) parts.push(limit(q.limit));
  return query(collection(fs, col), ...parts);
}
const snapRow = (s) => ({ id: s.id, ...s.data() });

export const firebaseDb = {
  async get(path) { const s = await getDoc(doc(fs, path)); return s.exists() ? snapRow(s) : null; },
  async set(path, data, opts = {}) {
    if (opts.merge) await setDoc(doc(fs, path), conv(data), { merge: true });
    else await setDoc(doc(fs, path), convForCreate(data));
  },
  async add(col, data) { const r = await addDoc(collection(fs, col), convForCreate(data)); return r.id; },
  async update(path, patch) { await updateDoc(doc(fs, path), conv(patch)); },
  async remove(path) { await deleteDoc(doc(fs, path)); },
  async list(col, q) { const s = await getDocs(buildQuery(col, q)); return s.docs.map(snapRow); },
  async count(col, q) {
    const s = await getCountFromServer(buildQuery(col, { ...q, orderBy: undefined, limit: undefined }));
    return s.data().count;
  },
  watch(path, cb) {
    return onSnapshot(doc(fs, path), (s) => cb(s.exists() ? snapRow(s) : null), (e) => { console.warn('watch', path, e.message); cb(null); });
  },
  watchList(col, q, cb) {
    return onSnapshot(buildQuery(col, q), (s) => cb(s.docs.map(snapRow)), (e) => { console.warn('watchList', col, e.message); cb([]); });
  },
};

// Demo data store: a tiny Firestore-like document DB kept in localStorage.
// Supports realtime listeners across tabs (via the storage event), so you can open
// a teen tab and a counsellor tab side by side and watch messages arrive.
import { isOp } from './ops';

const KEY = 'trucare-demo-db-v1';
let store = load();
const listeners = new Set();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* quota */ }
  notify();
}
function notify() { listeners.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }); }

window.addEventListener('storage', (e) => {
  if (e.key === KEY) { store = load(); notify(); }
});

export const demoStore = {
  isEmpty: () => Object.keys(store).length === 0,
  reset: () => { store = {}; localStorage.removeItem(KEY); notify(); },
  raw: () => store,
  bulk: (docs) => { Object.entries(docs).forEach(([p, d]) => { store[p] = d; }); persist(); },
};

const randId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const parentOf = (path) => path.split('/').slice(0, -1).join('/');
const withId = (path, d) => (d ? { id: path.split('/').pop(), ...d } : null);

function applyPatch(base, patch) {
  const out = { ...(base || {}) };
  for (const [k, v] of Object.entries(patch)) {
    if (isOp(v)) {
      if (v.__op === 'inc') out[k] = (out[k] || 0) + v.n;
      else if (v.__op === 'union') out[k] = [...new Set([...(out[k] || []), ...v.v])];
      else if (v.__op === 'remove') out[k] = (out[k] || []).filter((x) => !v.v.includes(x));
      else if (v.__op === 'del') delete out[k];
    } else if (k.includes('.')) {
      const [a, b] = k.split('.');
      out[a] = { ...(out[a] || {}), [b]: v };
    } else out[k] = v;
  }
  return out;
}

function matches(d, [f, o, v]) {
  const x = f.includes('.') ? f.split('.').reduce((a, k) => (a ? a[k] : undefined), d) : d[f];
  switch (o) {
    case '==': return x === v;
    case '!=': return x !== v;
    case '<': return x < v;
    case '<=': return x <= v;
    case '>': return x > v;
    case '>=': return x >= v;
    case 'in': return v.includes(x);
    case 'array-contains': return Array.isArray(x) && x.includes(v);
    default: return true;
  }
}

function runQuery(col, q = {}) {
  const depth = col.split('/').length + 1;
  let rows = Object.entries(store)
    .filter(([p]) => p.startsWith(col + '/') && p.split('/').length === depth)
    .map(([p, d]) => withId(p, d));
  (q.where || []).forEach((w) => { rows = rows.filter((r) => matches(r, w)); });
  if (q.orderBy) {
    const [f, dir = 'asc'] = q.orderBy;
    rows.sort((a, b) => ((a[f] ?? 0) > (b[f] ?? 0) ? 1 : -1) * (dir === 'desc' ? -1 : 1));
  }
  if (q.limit) rows = rows.slice(0, q.limit);
  return rows;
}

const tick = () => new Promise((r) => setTimeout(r, 0));

export const demoDb = {
  async get(path) { await tick(); return withId(path, store[path]); },
  async set(path, data, opts = {}) {
    store[path] = opts.merge ? applyPatch(store[path], data) : applyPatch({}, data);
    persist();
  },
  async add(col, data) {
    const id = randId();
    store[`${col}/${id}`] = applyPatch({}, data);
    persist();
    return id;
  },
  async update(path, patch) {
    if (!store[path]) throw new Error('Document not found: ' + path);
    store[path] = applyPatch(store[path], patch);
    persist();
  },
  async remove(path) {
    Object.keys(store).forEach((p) => { if (p === path || p.startsWith(path + '/')) delete store[p]; });
    persist();
  },
  async list(col, q) { await tick(); return runQuery(col, q); },
  async count(col, q) { await tick(); return runQuery(col, q).length; },
  watch(path, cb) {
    let last;
    const fn = () => { const s = JSON.stringify(store[path] ?? null); if (s !== last) { last = s; cb(withId(path, store[path])); } };
    listeners.add(fn); setTimeout(fn, 0);
    return () => listeners.delete(fn);
  },
  watchList(col, q, cb) {
    let last;
    const fn = () => { const rows = runQuery(col, q); const s = JSON.stringify(rows); if (s !== last) { last = s; cb(rows); } };
    listeners.add(fn); setTimeout(fn, 0);
    return () => listeners.delete(fn);
  },
  parentOf,
};

// Private-name protection.
// The teen's real name never leaves the browser in plain text. It is encrypted with
// AES-GCM using a key derived (PBKDF2, 150k rounds) from their password, and only the
// ciphertext is stored in Firestore. Nobody else — counsellors, admins, or the server —
// can read it. After a password reset the old key is gone, so the teen types it again.
const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(secret, salt, iterations = 150000) {
  const base = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

export async function encryptText(text, secret, iterations) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(secret, salt, iterations);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text));
  return { v: 1, salt: b64(salt), iv: b64(iv), ct: b64(ct), it: iterations || 150000 };
}

export async function decryptText(blob, secret) {
  if (!blob?.ct) return null;
  try {
    const key = await deriveKey(secret, unb64(blob.salt), blob.it || 150000);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(blob.iv) }, key, unb64(blob.ct));
    return dec.decode(pt);
  } catch {
    return null; // wrong key (e.g. password was reset)
  }
}

// ---- Session + PIN storage (this device only) ----
const NAME_KEY = 'tc-private-name';
export const sessionName = {
  get: () => sessionStorage.getItem(NAME_KEY),
  set: (n) => sessionStorage.setItem(NAME_KEY, n),
  clear: () => sessionStorage.removeItem(NAME_KEY),
};

const pinKey = (uid) => `tc-pin-${uid}`;
export const pinStore = {
  has: (uid) => !!localStorage.getItem(pinKey(uid)),
  async set(uid, pin, name) {
    const check = await encryptText('ok', pin + uid, 60000);
    const wrapped = name ? await encryptText(name, pin + uid, 60000) : null;
    localStorage.setItem(pinKey(uid), JSON.stringify({ check, wrapped }));
  },
  async unlock(uid, pin) {
    const raw = localStorage.getItem(pinKey(uid));
    if (!raw) return { ok: false };
    const { check, wrapped } = JSON.parse(raw);
    const ok = (await decryptText(check, pin + uid)) === 'ok';
    if (!ok) return { ok: false };
    return { ok: true, name: wrapped ? await decryptText(wrapped, pin + uid) : null };
  },
  clear: (uid) => localStorage.removeItem(pinKey(uid)),
};
const UNLOCK = 'tc-unlocked';
export const unlockFlag = { get: () => sessionStorage.getItem(UNLOCK) === '1', set: () => sessionStorage.setItem(UNLOCK, '1'), clear: () => sessionStorage.removeItem(UNLOCK) };

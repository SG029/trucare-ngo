// Chooses Firebase or the local demo backend at startup.
import { IS_DEMO } from './config';

const impl = { db: null, auth: null };

export async function initBackend() {
  if (IS_DEMO) {
    const [{ demoDb }, { demoAuth }, { ensureDemoSeed }] = await Promise.all([
      import('./demoDb'), import('./demoAuth'), import('./seed'),
    ]);
    impl.db = demoDb; impl.auth = demoAuth;
    await ensureDemoSeed();
  } else {
    const [{ firebaseDb }, { firebaseAuth }] = await Promise.all([import('./firebaseDb'), import('./firebaseAuth')]);
    impl.db = firebaseDb; impl.auth = firebaseAuth;
  }
}

const proxy = (key) => new Proxy({}, { get: (_, prop) => impl[key][prop] });
export const db = proxy('db');
export const auth = proxy('auth');

#!/usr/bin/env node
// One-time setup for a real Firebase project: creates your NGO, its first admin account,
// and two starter invite codes. Run on your own computer (never commit the key file):
//
//   node scripts/setup-firebase.mjs --key ./service-account.json \
//     --org udaan --name "Udaan NGO" --city "Delhi" \
//     --admin-email admin@yourngo.org --admin-password "a-strong-password"
//
// Optional: --sample-circles   adds nothing hosted until a counsellor is approved, so it is skipped by default.
import { readFileSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => {
  if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return acc;
}, []));

const need = ['key', 'org', 'name', 'admin-email', 'admin-password'];
const missing = need.filter((k) => !args[k]);
if (missing.length) {
  console.error(`Missing: ${missing.map((m) => `--${m}`).join(' ')}\nSee the top of this file for an example.`);
  process.exit(1);
}
if (String(args['admin-password']).length < 8) { console.error('Admin password must be at least 8 characters.'); process.exit(1); }

const sa = JSON.parse(readFileSync(args.key, 'utf8'));
initializeApp({ credential: cert(sa) });
const db = getFirestore();
const auth = getAuth();
const orgId = String(args.org).toLowerCase().replace(/[^a-z0-9-]/g, '');
const now = Date.now();

const code = (prefix) => (prefix.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3).padEnd(3, 'X') + Math.random().toString(36).slice(2, 5).toUpperCase()).slice(0, 6);

async function main() {
  console.log(`Project: ${sa.project_id}`);
  await db.doc(`orgs/${orgId}`).set({ name: args.name, city: args.city || '', officeHours: { start: 9, end: 21 }, createdAt: now }, { merge: true });
  console.log(`✓ NGO "${args.name}" (id: ${orgId})`);

  let user;
  try { user = await auth.getUserByEmail(args['admin-email']); console.log('• Admin account already exists — reusing it'); }
  catch { user = await auth.createUser({ email: args['admin-email'], password: args['admin-password'], emailVerified: true, displayName: `${args.name} admin` }); }
  await db.doc(`users/${user.uid}`).set({ orgId, role: 'admin', createdAt: now });
  await db.doc(`orgs/${orgId}/members/${user.uid}`).set({ role: 'admin', status: 'active', name: args.name, title: 'Programme Admin', createdAt: now }, { merge: true });
  console.log(`✓ Admin: ${args['admin-email']}`);

  const codes = [];
  for (const [centre, ageBand] of [[`${args.name} centre`, '12-14'], [`${args.name} centre`, '15-18']]) {
    const c = code(args.name);
    await db.doc(`inviteCodes/${c}`).set({ orgId, centre, ageBand, maxUses: 50, uses: 0, expiresAt: now + 180 * 864e5, active: true, createdAt: now });
    codes.push(`${c} (${ageBand})`);
  }
  console.log(`✓ Invite codes: ${codes.join(', ')}`);
  console.log('\nNext: deploy firestore.rules, then log in at your site with the admin email.');
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

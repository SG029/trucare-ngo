// Vercel serverless function: guardian consent, guardian data requests, and admin deletion.
// Runs with the Firebase Admin SDK, so OTPs are checked on the server and nobody can approve
// consent from the browser. Configure in Vercel → Settings → Environment Variables:
//   FIREBASE_SERVICE_ACCOUNT   the full service-account JSON (one line)   ← required
//   SMS_PROVIDER = msg91 | twilio                                         ← which SMS service to use
//   MSG91_AUTH_KEY, MSG91_CONSENT_TEMPLATE_ID, MSG91_OTP_TEMPLATE_ID       ← for MSG91 (DLT-approved flows)
//   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM                     ← for Twilio
//   ALLOW_DEV_OTP=true                                                     ← optional, testing only: show the OTP on screen when no SMS provider is set
import crypto from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

function admin() {
  if (!getApps().length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!raw) throw Object.assign(new Error('Server is not configured: FIREBASE_SERVICE_ACCOUNT is missing.'), { status: 500 });
    const sa = JSON.parse(raw);
    if (sa.private_key) sa.private_key = sa.private_key.replace(/\\n/g, '\n');
    initializeApp({ credential: cert(sa) });
  }
  return { db: getFirestore(), auth: getAuth() };
}

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const otp6 = () => String(crypto.randomInt(100000, 1000000));
const token = () => crypto.randomBytes(12).toString('hex'); // 24 chars — fits a DLT {#var#} (max 30)
const digits10 = (p) => String(p || '').replace(/\D/g, '').slice(-10);
const fail = (status, message) => Object.assign(new Error(message), { status });
const smsProvider = () => {
  const p = (process.env.SMS_PROVIDER || '').toLowerCase();
  if (p === 'msg91' && process.env.MSG91_AUTH_KEY) return 'msg91';
  if ((p === 'twilio' || !p) && process.env.TWILIO_ACCOUNT_SID) return 'twilio';
  return null;
};
const devOtp = () => process.env.ALLOW_DEV_OTP === 'true' && !smsProvider();

// The exact wording of each SMS. For MSG91 these must match your DLT-approved templates,
// with ##ngo##, ##link## and ##code## as the variables.
const TEXTS = {
  consent: (v) => `TruCare: Your child wants to join the ${v.ngo} programme. Review and decide at ${v.link} Code: ${v.code}. Chats are never shared with you.`,
  otp: (v) => `TruCare: Your verification code is ${v.code}. It expires in 10 minutes.`,
};

// Returns true if an SMS was sent, false if no provider is configured.
async function sendSms(to, kind, vars) {
  const provider = smsProvider();
  if (!provider) return false;
  const d = digits10(to);

  if (provider === 'msg91') {
    const templateId = kind === 'consent' ? process.env.MSG91_CONSENT_TEMPLATE_ID : process.env.MSG91_OTP_TEMPLATE_ID;
    if (!templateId) throw fail(500, `SMS template for "${kind}" is not set up yet.`);
    const r = await fetch('https://control.msg91.com/api/v5/flow', {
      method: 'POST',
      headers: { authkey: process.env.MSG91_AUTH_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ template_id: templateId, short_url: '0', recipients: [{ mobiles: `91${d}`, ...vars }] }),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok || out.type === 'error') { console.error('MSG91', r.status, out); throw fail(502, 'We couldn’t send the SMS. Please check the number and try again.'); }
    return true;
  }

  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: tok, TWILIO_FROM: from } = process.env;
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${sid}:${tok}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To: `+91${d}`, From: from, Body: TEXTS[kind](vars) }),
  });
  if (!r.ok) { console.error('Twilio', r.status, await r.text().catch(() => '')); throw fail(502, 'We couldn’t send the SMS. Please check the number and try again.'); }
  return true;
}

async function caller(req, auth) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) throw fail(401, 'Please log in again.');
  try { return await auth.verifyIdToken(h.slice(7)); } catch { throw fail(401, 'Please log in again.'); }
}

// Simple per-key throttle stored in Firestore
async function throttle(db, key, max, windowMs) {
  const ref = db.doc(`rateLimits/${sha(key).slice(0, 32)}`);
  await db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    const now = Date.now();
    const d = s.exists && s.data().resetAt > now ? s.data() : { count: 0, resetAt: now + windowMs };
    if (d.count >= max) throw fail(429, 'Too many attempts. Please wait a few minutes and try again.');
    tx.set(ref, { count: d.count + 1, resetAt: d.resetAt });
  });
}

const actions = {
  // Teen (logged in) asks us to SMS their guardian
  async 'start-consent'({ body, req, db, auth }) {
    const user = await caller(req, auth);
    const idx = (await db.doc(`users/${user.uid}`).get()).data();
    if (!idx || idx.role !== 'kid') throw fail(403, 'Only teen accounts need guardian consent.');
    const orgId = idx.orgId;
    const [member, priv, org] = await Promise.all([
      db.doc(`orgs/${orgId}/members/${user.uid}`).get(), db.doc(`orgs/${orgId}/private/${user.uid}`).get(), db.doc(`orgs/${orgId}`).get(),
    ]);
    if (!member.exists || !priv.exists) throw fail(400, 'Your profile is incomplete. Please try joining again.');
    if (member.data().consentStatus === 'approved') return { sent: false, alreadyApproved: true };
    await throttle(db, `consent:${user.uid}`, 5, 60 * 60 * 1000);
    const phone = priv.data().guardianPhone;
    const t = token(); const code = otp6();
    await db.doc(`consentTokens/${t}`).set({ orgId, kidUid: user.uid, alias: member.data().alias, otpHash: sha(code), createdAt: Date.now(), expiresAt: Date.now() + 7 * 864e5, attempts: 0 });
    if (member.data().consentStatus === 'declined') await db.doc(`orgs/${orgId}/members/${user.uid}`).update({ consentStatus: 'pending' });
    await db.doc(`orgs/${orgId}/consents/${user.uid}`).set({ kidUid: user.uid, alias: member.data().alias, guardianPhone: phone, relation: priv.data().guardianRelation || '', method: 'SMS OTP', status: 'pending', updatedAt: Date.now() }, { merge: true });
    await db.doc(`guardianIndex/${sha(digits10(phone)).slice(0, 24)}`).set({ kids: FieldValue.arrayUnion({ orgId, kidUid: user.uid }) }, { merge: true });
    const origin = /^https?:\/\/[^/]+$/.test(body.origin || '') ? body.origin : `https://${req.headers.host}`;
    const link = `${origin}/consent/${t}`;
    const ngo = org.data()?.name || 'their NGO';
    const sent = await sendSms(phone, 'consent', { ngo: ngo.slice(0, 30), link, code, token: t });
    if (!sent && !devOtp()) throw fail(500, 'SMS is not set up yet. Ask your NGO to finish the TruCare setup.');
    return { sent: true, ...(sent ? {} : { demo: { link, otp: code } }) };
  },

  async 'consent-info'({ body, db }) {
    const s = await db.doc(`consentTokens/${String(body.token || '').replace(/[^a-f0-9]/g, '')}`).get();
    if (!s.exists || s.data().expiresAt < Date.now()) throw fail(404, 'This link is not valid or has expired. Ask your child to resend the SMS.');
    const c = s.data();
    const org = await db.doc(`orgs/${c.orgId}`).get();
    return { alias: c.alias, ngoName: org.data()?.name || 'your NGO' };
  },

  async 'consent-decide'({ body, db }) {
    const ref = db.doc(`consentTokens/${String(body.token || '').replace(/[^a-f0-9]/g, '')}`);
    const s = await ref.get();
    if (!s.exists || s.data().expiresAt < Date.now()) throw fail(404, 'This link is not valid or has expired.');
    const c = s.data();
    if (c.attempts >= 5) throw fail(429, 'Too many wrong codes. Ask your child to resend the SMS.');
    if (sha(String(body.otp || '')) !== c.otpHash) { await ref.update({ attempts: FieldValue.increment(1) }); throw fail(400, 'That code doesn’t match. Please check the SMS.'); }
    const status = body.decision === 'approve' ? 'approved' : 'declined';
    await db.doc(`orgs/${c.orgId}/members/${c.kidUid}`).update({ consentStatus: status, consentAt: Date.now() });
    await db.doc(`orgs/${c.orgId}/consents/${c.kidUid}`).set({ status, updatedAt: Date.now() }, { merge: true });
    await ref.delete();
    return { status };
  },

  async 'guardian-otp-send'({ body, db }) {
    const d = digits10(body.phone);
    if (d.length !== 10) throw fail(400, 'Enter a 10-digit mobile number.');
    await throttle(db, `gotp:${d}`, 5, 60 * 60 * 1000);
    const idx = await db.doc(`guardianIndex/${sha(d).slice(0, 24)}`).get();
    const code = otp6();
    await db.doc(`guardianOtps/${sha(d).slice(0, 24)}`).set({ otpHash: sha(code), expiresAt: Date.now() + 10 * 60000, attempts: 0 });
    // Always answer the same way so nobody can test which numbers are registered
    if (idx.exists) {
      const sent = await sendSms(d, 'otp', { code });
      if (!sent && devOtp()) return { sent: true, demo: { otp: code } };
      if (!sent) throw fail(500, 'SMS is not set up yet. Please contact the NGO.');
    }
    return { sent: true };
  },

  async 'guardian-otp-verify'({ body, db }) {
    const d = digits10(body.phone);
    const ref = db.doc(`guardianOtps/${sha(d).slice(0, 24)}`);
    const s = await ref.get();
    if (!s.exists || s.data().expiresAt < Date.now() || s.data().attempts >= 5) throw fail(400, 'That code doesn’t match or has expired.');
    if (sha(String(body.otp || '')) !== s.data().otpHash) { await ref.update({ attempts: FieldValue.increment(1) }); throw fail(400, 'That code doesn’t match or has expired.'); }
    await ref.delete();
    const idx = await db.doc(`guardianIndex/${sha(d).slice(0, 24)}`).get();
    const links = idx.exists ? idx.data().kids || [] : [];
    const kids = [];
    for (const k of links) {
      const [m, o] = await Promise.all([db.doc(`orgs/${k.orgId}/members/${k.kidUid}`).get(), db.doc(`orgs/${k.orgId}`).get()]);
      if (m.exists) kids.push({ ...k, alias: m.data().alias, ngoName: o.data()?.name });
    }
    const session = token();
    await db.doc(`guardianSessions/${session}`).set({ phone: d, kids: links, expiresAt: Date.now() + 30 * 60000 });
    return { session, kids };
  },

  async 'data-request'({ body, db }) {
    const s = await db.doc(`guardianSessions/${String(body.session || '').replace(/[^a-f0-9]/g, '')}`).get();
    if (!s.exists || s.data().expiresAt < Date.now()) throw fail(401, 'Your session expired. Please verify again.');
    if (!s.data().kids.some((k) => k.kidUid === body.kidUid && k.orgId === body.orgId)) throw fail(403, 'Not allowed.');
    const { orgId, kidUid } = body;
    const type = body.type === 'delete' ? 'delete' : 'export';
    const m = (await db.doc(`orgs/${orgId}/members/${kidUid}`).get()).data() || {};
    const ref = await db.collection(`orgs/${orgId}/dataRequests`).add({ kidUid, alias: m.alias || '', type, status: type === 'export' ? 'done' : 'submitted', createdAt: Date.now(), dueAt: Date.now() + 48 * 36e5 });
    if (type === 'delete') { await db.doc(`orgs/${orgId}/members/${kidUid}`).update({ status: 'deletion_requested' }); return { id: ref.id }; }
    const [p, o] = await Promise.all([db.doc(`orgs/${orgId}/private/${kidUid}`).get(), db.doc(`orgs/${orgId}`).get()]);
    const pd = p.data() || {};
    return {
      id: ref.id,
      file: {
        exportedAt: new Date().toISOString(), ngo: o.data()?.name, alias: m.alias, ageBand: m.ageBand, language: m.language,
        joined: m.createdAt && new Date(m.createdAt).toISOString(), consentStatus: m.consentStatus, consentDate: m.consentAt && new Date(m.consentAt).toISOString(),
        dateOfBirth: pd.dob, guardianPhone: pd.guardianPhone,
        note: 'Chats are never included. The child’s real name is encrypted and only they can read it.',
      },
    };
  },

  // NGO admin permanently deletes a teen (auth account + all their records)
  async 'admin-delete-kid'({ body, req, db, auth }) {
    const user = await caller(req, auth);
    const { orgId, kidUid, requestId } = body;
    const me = await db.doc(`orgs/${orgId}/members/${user.uid}`).get();
    if (!me.exists || me.data().role !== 'admin') throw fail(403, 'Only NGO admins can do this.');
    const target = await db.doc(`orgs/${orgId}/members/${kidUid}`).get();
    if (!target.exists || target.data().role !== 'kid') throw fail(404, 'Teen not found.');
    const bw = db.bulkWriter();
    await db.recursiveDelete(db.doc(`orgs/${orgId}/chats/${kidUid}`), bw);
    for (const col of ['talkRequests', 'bookings', 'raisedHands', 'moods', 'wins', 'notes']) {
      const q = await db.collection(`orgs/${orgId}/${col}`).where('kidUid', '==', kidUid).get();
      q.docs.forEach((d) => bw.delete(d.ref));
    }
    ['members', 'private', 'consents'].forEach((c) => bw.delete(db.doc(`orgs/${orgId}/${c}/${kidUid}`)));
    bw.delete(db.doc(`users/${kidUid}`));
    await bw.close();
    await auth.deleteUser(kidUid).catch(() => {});
    if (requestId) await db.doc(`orgs/${orgId}/dataRequests/${requestId}`).set({ status: 'done', doneAt: Date.now() }, { merge: true });
    return { ok: true };
  },
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const fn = actions[body.action];
    if (!fn) throw fail(400, 'Unknown action');
    const { db, auth } = admin();
    res.status(200).json(await fn({ body, req, db, auth }));
  } catch (e) {
    console.error(e);
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong on our side. Please try again.' });
  }
}
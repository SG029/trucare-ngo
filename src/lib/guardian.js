// Guardian consent + guardian data requests.
// Firebase mode: calls the Vercel serverless function /api/guardian (uses the Admin SDK,
//   verifies OTPs server-side and sends SMS through Twilio when configured).
// Demo mode: the same flow is simulated in the browser, and the SMS is shown on screen.
import { IS_DEMO } from './config';
import { db, auth } from './backend';
import { P } from './api';
import { sha } from './util';

const otp6 = () => String(Math.floor(100000 + Math.random() * 900000));
const token = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');

async function call(action, body = {}, withAuth = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (withAuth) headers.Authorization = `Bearer ${await auth.idToken()}`;
  const r = await fetch('/api/guardian', { method: 'POST', headers, body: JSON.stringify({ action, ...body }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Server error. Please try again.');
  return data;
}

// ---------------- demo implementation ----------------
const demo = {
  async startConsent({ orgId, uid, alias }) {
    const priv = await db.get(P.priv(orgId, uid));
    const t = token(); const code = otp6();
    await db.set(`consentTokens/${t}`, { orgId, kidUid: uid, alias, otpHash: await sha(code), createdAt: Date.now(), expiresAt: Date.now() + 7 * 864e5, attempts: 0 });
    await db.set(`${P.consents(orgId)}/${uid}`, { kidUid: uid, alias, guardianPhone: priv?.guardianPhone || '', relation: priv?.guardianRelation || '', method: 'SMS OTP', status: 'pending', updatedAt: Date.now() });
    const m = await db.get(P.member(orgId, uid));
    if (m && m.consentStatus === 'declined') await db.update(P.member(orgId, uid), { consentStatus: 'pending' });
    const phone = priv?.guardianPhone || '';
    const idxPath = `guardianIndex/${(await sha(phone.replace(/\D/g, '').slice(-10))).slice(0, 24)}`;
    const idx = (await db.get(idxPath)) || { kids: [] };
    if (!idx.kids.some((k) => k.kidUid === uid)) idx.kids.push({ orgId, kidUid: uid });
    await db.set(idxPath, { kids: idx.kids });
    return { sent: true, demo: { link: `${window.location.origin}/consent/${t}`, otp: code } };
  },
  async consentInfo(t) {
    const c = await db.get(`consentTokens/${t}`);
    if (!c) throw new Error('This link is not valid or has already been used.');
    const org = await db.get(P.org(c.orgId));
    const priv = await db.get(P.priv(c.orgId, c.kidUid));
    const member = await db.get(P.member(c.orgId, c.kidUid));
    return { alias: c.alias, ngoName: org?.name || 'your NGO', phoneMasked: priv?.guardianPhone || '', status: member?.consentStatus || 'pending' };
  },
  async decide(t, code, decision) {
    const c = await db.get(`consentTokens/${t}`);
    if (!c) throw new Error('This link is not valid or has already been used.');
    if (c.attempts >= 5) throw new Error('Too many wrong codes. Ask your child to resend the SMS.');
    if ((await sha(code)) !== c.otpHash) { await db.update(`consentTokens/${t}`, { attempts: (c.attempts || 0) + 1 }); throw new Error('That code doesn’t match. Please check the SMS.'); }
    const status = decision === 'approve' ? 'approved' : 'declined';
    await db.update(P.member(c.orgId, c.kidUid), { consentStatus: status, consentAt: Date.now() });
    await db.update(`${P.consents(c.orgId)}/${c.kidUid}`, { status, updatedAt: Date.now() });
    await db.remove(`consentTokens/${t}`);
    return { status };
  },
  async sendGuardianOtp(phone) {
    const key = (await sha(phone.replace(/\D/g, '').slice(-10))).slice(0, 24);
    const code = otp6();
    await db.set(`guardianOtps/${key}`, { otpHash: await sha(code), expiresAt: Date.now() + 10 * 60000 });
    return { sent: true, demo: { otp: code } };
  },
  async verifyGuardianOtp(phone, code) {
    const d = phone.replace(/\D/g, '').slice(-10);
    const key = (await sha(d)).slice(0, 24);
    const o = await db.get(`guardianOtps/${key}`);
    if (!o || o.expiresAt < Date.now() || o.otpHash !== (await sha(code))) throw new Error('That code doesn’t match or has expired.');
    const idx = (await db.get(`guardianIndex/${(await sha(d)).slice(0, 24)}`)) || { kids: [] };
    const kids = [];
    for (const k of idx.kids) {
      const m = await db.get(P.member(k.orgId, k.kidUid));
      const org = await db.get(P.org(k.orgId));
      if (m) kids.push({ ...k, alias: m.alias, ngoName: org?.name, status: m.status });
    }
    const session = token();
    await db.set(`guardianSessions/${session}`, { phone: d, kids: idx.kids, expiresAt: Date.now() + 30 * 60000 });
    return { session, kids };
  },
  async dataRequest(session, kid, type) {
    const s = await db.get(`guardianSessions/${session}`);
    if (!s || s.expiresAt < Date.now()) throw new Error('Your session expired. Please verify again.');
    if (!s.kids.some((k) => k.kidUid === kid.kidUid)) throw new Error('Not allowed.');
    const id = await db.add(P.dataRequests(kid.orgId), { kidUid: kid.kidUid, alias: kid.alias, type, status: type === 'export' ? 'done' : 'submitted', createdAt: Date.now(), dueAt: Date.now() + 48 * 36e5 });
    if (type === 'delete') await db.update(P.member(kid.orgId, kid.kidUid), { status: 'deletion_requested' });
    let file = null;
    if (type === 'export') {
      const m = await db.get(P.member(kid.orgId, kid.kidUid));
      const p = await db.get(P.priv(kid.orgId, kid.kidUid));
      const org = await db.get(P.org(kid.orgId));
      file = { exportedAt: new Date().toISOString(), ngo: org?.name, alias: m?.alias, ageBand: m?.ageBand, language: m?.language, joined: m?.createdAt && new Date(m.createdAt).toISOString(), consentStatus: m?.consentStatus, consentDate: m?.consentAt && new Date(m.consentAt).toISOString(), dateOfBirth: p?.dob, guardianPhone: p?.guardianPhone, note: 'Chats are never included. The child’s real name is encrypted and only they can read it.' };
    }
    return { id, file };
  },
  async adminDeleteKid(orgId, kidUid, requestId) {
    const paths = [P.member(orgId, kidUid), P.priv(orgId, kidUid), P.chat(orgId, kidUid), P.user(kidUid), `${P.consents(orgId)}/${kidUid}`];
    for (const p of paths) await db.remove(p);
    const { demoAuth } = await import('./demoAuth');
    await demoAuth.deleteByUid(kidUid);
    if (requestId) await db.update(`${P.dataRequests(orgId)}/${requestId}`, { status: 'done', doneAt: Date.now() });
  },
};

// ---------------- server implementation ----------------
const server = {
  startConsent: () => call('start-consent', { origin: window.location.origin }, true),
  consentInfo: (t) => call('consent-info', { token: t }),
  decide: (t, code, decision) => call('consent-decide', { token: t, otp: code, decision }),
  sendGuardianOtp: (phone) => call('guardian-otp-send', { phone }),
  verifyGuardianOtp: (phone, code) => call('guardian-otp-verify', { phone, otp: code }),
  dataRequest: (session, kid, type) => call('data-request', { session, orgId: kid.orgId, kidUid: kid.kidUid, type }),
  adminDeleteKid: (orgId, kidUid, requestId) => call('admin-delete-kid', { orgId, kidUid, requestId }, true),
};

export const guardian = IS_DEMO ? demo : server;
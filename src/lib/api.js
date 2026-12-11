// All app data operations. Works with either backend (Firebase or demo) through `db`.
import { db, auth } from './backend';
import { op } from './ops';
import { encryptText, decryptText, sessionName } from './crypto';
import { guardian } from './guardian';

export const P = {
  org: (o) => `orgs/${o}`,
  members: (o) => `orgs/${o}/members`,
  member: (o, u) => `orgs/${o}/members/${u}`,
  priv: (o, u) => `orgs/${o}/private/${u}`,
  requests: (o) => `orgs/${o}/talkRequests`,
  chats: (o) => `orgs/${o}/chats`,
  chat: (o, k) => `orgs/${o}/chats/${k}`,
  messages: (o, k) => `orgs/${o}/chats/${k}/messages`,
  notes: (o) => `orgs/${o}/notes`,
  bookings: (o) => `orgs/${o}/bookings`,
  taken: (o) => `orgs/${o}/takenSlots`,
  availability: (o, c) => `orgs/${o}/availability/${c}`,
  circles: (o) => `orgs/${o}/circles`,
  circle: (o, c) => `orgs/${o}/circles/${c}`,
  circleMsgs: (o, c) => `orgs/${o}/circles/${c}/messages`,
  participants: (o, c) => `orgs/${o}/circles/${c}/participants`,
  hands: (o) => `orgs/${o}/raisedHands`,
  moods: (o) => `orgs/${o}/moods`,
  wins: (o) => `orgs/${o}/wins`,
  concerns: (o) => `orgs/${o}/concerns`,
  audit: (o) => `orgs/${o}/audit`,
  consents: (o) => `orgs/${o}/consents`,
  dataRequests: (o) => `orgs/${o}/dataRequests`,
  codes: () => 'inviteCodes',
  code: (c) => `inviteCodes/${c}`,
  user: (u) => `users/${u}`,
};

export const STAFF_ROLES = ['counsellor', 'safeguarding'];
export const isStaff = (m) => m && STAFF_ROLES.includes(m.role) && m.status === 'active';
const now = () => Date.now();

// ---------- org & session ----------
export const getOrg = (o) => db.get(P.org(o));
export const listOrgs = () => db.list('orgs');
export const getUserIndex = (uid) => db.get(P.user(uid));
export const watchMember = (o, u, cb) => db.watch(P.member(o, u), cb);
export const watchOrg = (o, cb) => db.watch(P.org(o), cb);

export async function validateInviteCode(raw) {
  const code = raw.trim().toUpperCase();
  const c = await db.get(P.code(code));
  if (!c || !c.active) throw new Error('We couldn’t find that code. Check it with your field worker.');
  if (c.expiresAt && c.expiresAt < now()) throw new Error('This code has expired. Ask your NGO for a new one.');
  if (c.maxUses && c.uses >= c.maxUses) throw new Error('This code has been used up. Ask your NGO for a new one.');
  const org = await getOrg(c.orgId);
  return { ...c, code, orgName: org?.name || 'your NGO' };
}

// ---------- joining (teen) ----------
export async function joinAsKid(f) {
  const user = await auth.signUp(f.email, f.password);
  const encName = await encryptText(f.name.trim(), f.password);
  await db.set(P.user(user.uid), { orgId: f.orgId, role: 'kid', createdAt: now() });
  await db.set(P.member(f.orgId, user.uid), {
    role: 'kid', status: 'active', consentStatus: 'pending', alias: f.alias, avatar: f.avatar,
    ageBand: f.ageBand, language: f.language || 'en', counsellorId: null, inviteCode: f.code,
    centre: f.centre || '', createdAt: now(), lastSeen: now(),
  });
  await db.set(P.priv(f.orgId, user.uid), {
    encName, dob: f.dob, guardianPhone: f.guardianPhone, guardianRelation: f.guardianRelation, createdAt: now(),
  });
  await db.update(P.code(f.code), { uses: op.inc(1) });
  sessionName.set(f.name.trim());
  // If the SMS can't be sent, still finish joining: the teen can tap "Resend SMS" on the next screen.
  let consent = null;
  try { consent = await guardian.startConsent({ orgId: f.orgId, uid: user.uid, alias: f.alias }); sessionStorage.removeItem('tc-consent-error'); }
  catch (e) { sessionStorage.setItem('tc-consent-error', `We couldn’t text your guardian yet: ${e.message}`); }
  return { user, consent };
}

export async function unlockPrivateName(orgId, uid, password) {
  const p = await db.get(P.priv(orgId, uid));
  if (!p?.encName) return { name: null, needsReset: false };
  const name = await decryptText(p.encName, password);
  if (name) sessionName.set(name);
  return { name, needsReset: !name };
}
export async function setPrivateName(orgId, uid, name, password) {
  const encName = await encryptText(name.trim(), password);
  await db.update(P.priv(orgId, uid), { encName });
  sessionName.set(name.trim());
}

export const updateMember = (o, u, patch) => db.update(P.member(o, u), patch);
export const saveWin = (o, m, emoji, text) => db.add(P.wins(o), { kidUid: m.id, emoji, text, createdAt: now() });
export const saveMood = (o, m, value, context) => db.add(P.moods(o), { kidUid: m.id, value, context, createdAt: now() });

// ---------- talk requests ----------
export const watchStaff = (o, cb) => db.watchList(P.members(o), { where: [['role', 'in', STAFF_ROLES]] }, (rows) => cb(rows.filter((r) => r.status === 'active')));
export function watchMyRequest(o, kidUid, cb) {
  return db.watchList(P.requests(o), { where: [['kidUid', '==', kidUid]] }, (rows) => {
    const open = rows.filter((r) => r.status === 'waiting').sort((a, b) => b.createdAt - a.createdAt)[0];
    cb(open || null);
  });
}
export async function requestTalk(o, m, { note = '', reason = 'Requested 1:1 text chat', offline = false } = {}) {
  const id = await db.add(P.requests(o), {
    kidUid: m.id, alias: m.alias, avatar: m.avatar, ageBand: m.ageBand, reason, note: note || '',
    status: 'waiting', offline, createdAt: now(),
  });
  if (note) await sendMessage(o, m.id, { uid: m.id, role: 'kid', text: note, member: m });
  return id;
}
export const cancelRequest = (o, id) => db.update(`${P.requests(o)}/${id}`, { status: 'cancelled', closedAt: now() });
export const watchWaiting = (o, cb) => db.watchList(P.requests(o), { where: [['status', '==', 'waiting']] }, (rows) => cb(rows.sort((a, b) => a.createdAt - b.createdAt)));

export async function claimRequest(o, req, staff) {
  await db.update(`${P.requests(o)}/${req.id}`, { status: 'claimed', claimedBy: staff.id, claimedByName: staff.name, claimedAt: now() });
  await assignKid(o, { id: req.kidUid, alias: req.alias, avatar: req.avatar, ageBand: req.ageBand }, staff, 'Waiting queue');
}
// Make `staff` the teen's counsellor (if they have none or it's a hand-over) and open the chat.
export async function assignKid(o, kid, staff, screen = 'Raised hands') {
  const m = await db.get(P.member(o, kid.id));
  if (m && m.counsellorId !== staff.id) await db.update(P.member(o, kid.id), { counsellorId: staff.id, counsellorName: staff.name });
  await ensureChat(o, kid, staff);
  await logAudit(o, staff, { kidUid: kid.id, alias: kid.alias, screen });
}

// ---------- chat ----------
export async function ensureChat(o, kid, staff) {
  const existing = await db.get(P.chat(o, kid.id));
  if (existing) {
    if (staff && existing.counsellorId !== staff.id) await db.update(P.chat(o, kid.id), { counsellorId: staff.id, counsellorName: staff.name });
    return;
  }
  await db.set(P.chat(o, kid.id), {
    kidUid: kid.id, alias: kid.alias, avatar: kid.avatar, ageBand: kid.ageBand,
    counsellorId: staff?.id || null, counsellorName: staff?.name || null,
    lastText: '', lastAt: now(), lastBy: null, unreadForKid: 0, unreadForStaff: 0, createdAt: now(),
  });
}
export const watchChat = (o, k, cb) => db.watch(P.chat(o, k), cb);
export const watchMessages = (o, k, cb) => db.watchList(P.messages(o, k), { orderBy: ['at', 'asc'] }, cb);
export const watchStaffChats = (o, staffId, cb) => db.watchList(P.chats(o), { where: [['counsellorId', '==', staffId]] }, (rows) => cb(rows.sort((a, b) => b.lastAt - a.lastAt)));
export async function sendMessage(o, kidUid, { uid, role, text, member, staff }) {
  const t = text.trim();
  if (!t) return;
  const chat = await db.get(P.chat(o, kidUid));
  if (!chat && member) await ensureChat(o, member, null);
  await db.add(P.messages(o, kidUid), { uid, role, text: t.slice(0, 2000), at: now(), name: staff?.name || null });
  await db.update(P.chat(o, kidUid), {
    lastText: t.slice(0, 120), lastAt: now(), lastBy: role,
    ...(role === 'kid' ? { unreadForStaff: op.inc(1) } : { unreadForKid: op.inc(1) }),
  });
}
export const markChatRead = (o, kidUid, role) => db.update(P.chat(o, kidUid), role === 'kid' ? { unreadForKid: 0 } : { unreadForStaff: 0 }).catch(() => {});

// ---------- notes (counsellor-only) ----------
export const watchNotes = (o, kidUid, cb) => db.watchList(P.notes(o), { where: [['kidUid', '==', kidUid]] }, (r) => cb(r.sort((a, b) => b.createdAt - a.createdAt)));
export const addNote = (o, kidUid, staff, text) => db.add(P.notes(o), { kidUid, authorId: staff.id, authorName: staff.name, text: text.trim(), createdAt: now() });

// ---------- availability & bookings ----------
export const DEFAULT_AVAIL = { slotLength: 30, breakMin: 10, languages: ['English', 'Hindi'], slots: {} };
export const getAvailability = async (o, cid) => ({ ...DEFAULT_AVAIL, ...((await db.get(P.availability(o, cid))) || {}) });
export const watchAvailability = (o, cid, cb) => db.watch(P.availability(o, cid), (d) => cb({ ...DEFAULT_AVAIL, ...(d || {}) }));
export const saveAvailability = (o, cid, data) => db.set(P.availability(o, cid), { ...data, updatedAt: now() }, { merge: true });
export const watchCounsellorBookings = (o, cid, cb) => db.watchList(P.bookings(o), { where: [['counsellorId', '==', cid]] }, (r) => cb(r.filter((b) => b.status !== 'cancelled')));
export const watchKidBookings = (o, kid, cb) => db.watchList(P.bookings(o), { where: [['kidUid', '==', kid]] }, (r) => cb(r.filter((b) => b.status !== 'cancelled' && b.start > now() - 36e5).sort((a, b) => a.start - b.start)));
// A booked time is also recorded in takenSlots/{counsellorId_start}. Creating that doc fails if it
// already exists, which stops two teens booking the same slot — and lets teens see busy times
// without seeing who booked them.
export const watchTakenSlots = (o, cid, cb) => db.watchList(P.taken(o), { where: [['counsellorId', '==', cid]] }, cb);
export async function createBooking(o, m, counsellor, { start, mode, reminder, duration }) {
  const slotId = `${counsellor.id}_${start}`;
  if (await db.get(`${P.taken(o)}/${slotId}`)) throw new Error('Someone just booked that time. Please pick another slot.');
  try { await db.set(`${P.taken(o)}/${slotId}`, { counsellorId: counsellor.id, start, kidUid: m.id }); } catch { throw new Error('Someone just booked that time. Please pick another slot.'); }
  return db.add(P.bookings(o), {
    kidUid: m.id, alias: m.alias, avatar: m.avatar, counsellorId: counsellor.id, counsellorName: counsellor.name,
    start, duration, mode, reminder: !!reminder, status: 'confirmed', createdAt: now(),
  });
}
export async function cancelBooking(o, b) {
  await db.update(`${P.bookings(o)}/${b.id}`, { status: 'cancelled' });
  await db.remove(`${P.taken(o)}/${b.counsellorId}_${b.start}`).catch(() => {});
}

// ---------- circles ----------
export const watchCircles = (o, cb, band) => db.watchList(P.circles(o), band ? { where: [['ageBand', '==', band]] } : {}, (r) => cb(r.sort((a, b) => a.start - b.start)));
export const watchCircle = (o, id, cb) => db.watch(P.circle(o, id), cb);
export const createCircle = (o, data) => db.add(P.circles(o), { ...data, rsvps: [], rsvpInfo: {}, status: 'scheduled', createdAt: now() });
export const updateCircle = (o, id, patch) => db.update(P.circle(o, id), patch);
export async function rsvp(o, circle, m, going) {
  if (going) await db.update(P.circle(o, circle.id), { rsvps: op.union(m.id), [`rsvpInfo.${m.id}`]: { alias: m.alias, avatar: m.avatar } });
  else await db.update(P.circle(o, circle.id), { rsvps: op.remove(m.id) });
}
export const watchParticipants = (o, cid, cb) => db.watchList(P.participants(o, cid), {}, cb);
export const watchCircleMessages = (o, cid, cb) => db.watchList(P.circleMsgs(o, cid), { orderBy: ['at', 'asc'] }, cb);
export async function joinCircleRoom(o, cid, m, mode) {
  const path = `${P.participants(o, cid)}/${m.id}`;
  const existing = await db.get(path);
  if (existing) await db.update(path, { present: true, mode, rejoinedAt: now() });
  else await db.set(path, { alias: m.alias, avatar: m.avatar, mode, joinedAt: now(), present: true, muted: false, removed: false });
}
export const leaveCircleRoom = (o, cid, uid) => db.update(`${P.participants(o, cid)}/${uid}`, { present: false, leftAt: now() }).catch(() => {});
export const setParticipant = (o, cid, uid, patch) => db.update(`${P.participants(o, cid)}/${uid}`, patch);
export const sendCircleMessage = (o, cid, { uid, alias, avatar, role, text }) => {
  const t = text.trim(); if (!t) return null;
  return db.add(P.circleMsgs(o, cid), { uid, alias, avatar: avatar || null, role, text: t.slice(0, 1000), at: now() });
};
export const raiseHand = (o, circle, m) => db.add(P.hands(o), {
  circleId: circle.id, circleTitle: circle.title, topic: circle.topic, hostId: circle.hostId,
  kidUid: m.id, alias: m.alias, avatar: m.avatar, status: 'new', createdAt: now(),
});
export const watchHands = (o, cb) => db.watchList(P.hands(o), {}, (r) => cb(r.sort((a, b) => b.createdAt - a.createdAt)));
export const watchCircleHands = (o, cid, cb) => db.watchList(P.hands(o), { where: [['circleId', '==', cid]] }, (r) => cb(r.sort((a, b) => b.createdAt - a.createdAt)));
export const updateHand = (o, id, patch) => db.update(`${P.hands(o)}/${id}`, patch);

// ---------- safeguarding ----------
export const createConcern = (o, staff, data) => db.add(P.concerns(o), {
  ...data, raisedBy: staff.id, raisedByName: staff.name, status: 'new', actions: [], legal: null, createdAt: now(),
});
export const watchConcerns = (o, cb, staffId) => db.watchList(P.concerns(o), staffId ? { where: [['raisedBy', '==', staffId]] } : {}, (r) => cb(r.sort((a, b) => b.createdAt - a.createdAt)));
export const watchConcern = (o, id, cb) => db.watch(`${P.concerns(o)}/${id}`, cb);
export const updateConcern = (o, id, patch) => db.update(`${P.concerns(o)}/${id}`, { ...patch, updatedAt: now() });
export const addConcernAction = (o, id, staff, text) => db.update(`${P.concerns(o)}/${id}`, { actions: op.union({ by: staff.name, text: text.trim(), at: now() }), updatedAt: now() });

export const logAudit = (o, staff, { kidUid, alias, screen }) => db.add(P.audit(o), {
  actorId: staff.id, actorName: staff.name, actorRole: staff.role, kidUid, alias, screen, at: now(),
}).catch(() => {});
export const watchAudit = (o, cb) => db.watchList(P.audit(o), {}, (r) => cb(r.sort((a, b) => b.at - a.at)));

// ---------- staff accounts ----------
export async function signUpCounsellor(f) {
  const user = await auth.signUp(f.email, f.password);
  await db.set(P.user(user.uid), { orgId: f.orgId, role: 'counsellor', createdAt: now() });
  await db.set(P.member(f.orgId, user.uid), {
    role: 'counsellor', status: 'pending', name: f.name.trim(), languages: f.languages,
    credential: { title: f.credTitle || '', institution: f.credInstitution || '', fileName: f.fileName || '', regNo: f.regNo || '' },
    bio: '', online: false, createdAt: now(),
  });
  return user;
}
export const setOnline = (o, uid, online) => db.update(P.member(o, uid), { online, lastSeen: now() });

// ---------- admin ----------
export const watchMembers = (o, cb, role) => db.watchList(P.members(o), role ? { where: [['role', 'in', Array.isArray(role) ? role : [role]]] } : {}, cb);
export const watchCodes = (o, cb) => db.watchList(P.codes(), { where: [['orgId', '==', o]] }, (r) => cb(r.sort((a, b) => b.createdAt - a.createdAt)));
export async function createCode(o, { centre, ageBand, maxUses, expiresAt }) {
  const slug = centre.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4).padEnd(3, 'X');
  let code;
  for (let i = 0; i < 6; i++) {
    code = `${slug}${Math.random().toString(36).slice(2, 4).toUpperCase()}`.slice(0, 6);
    if (code.length < 6) code = code.padEnd(6, '7');
    if (!(await db.get(P.code(code)))) break;
  }
  await db.set(P.code(code), { orgId: o, centre, ageBand, maxUses: Number(maxUses) || 50, uses: 0, expiresAt, active: true, createdAt: now() });
  return code;
}
export const updateCode = (code, patch) => db.update(P.code(code), patch);
export const watchConsents = (o, cb) => db.watchList(P.consents(o), {}, (r) => cb(r.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))));
export const watchDataRequests = (o, cb) => db.watchList(P.dataRequests(o), {}, (r) => cb(r.sort((a, b) => b.createdAt - a.createdAt)));
export const updateOrg = (o, patch) => db.update(P.org(o), patch);

export async function overviewStats(o) {
  const [members, requests, circles, codes] = await Promise.all([
    db.list(P.members(o), { where: [['role', '==', 'kid']] }),
    db.list(P.requests(o)),
    db.list(P.circles(o)),
    db.list(P.codes(), { where: [['orgId', '==', o]] }),
  ]);
  const weekAgo = now() - 7 * 864e5;
  const claimed = requests.filter((r) => r.claimedAt);
  const avgReply = claimed.length ? claimed.reduce((s, r) => s + (r.claimedAt - r.createdAt), 0) / claimed.length : 0;
  const weeks = [...Array(7)].map((_, i) => {
    const end = now() - (6 - i) * 7 * 864e5; const start = end - 7 * 864e5;
    return {
      label: `Wk ${i + 1}`,
      chats: requests.filter((r) => r.createdAt >= start && r.createdAt < end).length,
      circles: circles.filter((c) => c.start >= start && c.start < end).length,
    };
  });
  const byTopic = {};
  circles.forEach((c) => { byTopic[c.topic] = (byTopic[c.topic] || 0) + 1; });
  const centres = {};
  members.forEach((m) => {
    const key = m.centre || codes.find((c) => c.id === m.inviteCode)?.centre || 'Other';
    centres[key] = centres[key] || { joined: 0, consents: 0, active: 0 };
    centres[key].joined++;
    if (m.consentStatus === 'approved') centres[key].consents++;
    if ((m.lastSeen || 0) > weekAgo) centres[key].active++;
  });
  return {
    kids: members.length,
    consents: members.filter((m) => m.consentStatus === 'approved').length,
    weeklyActive: members.filter((m) => (m.lastSeen || 0) > weekAgo).length,
    circlesHeld: circles.filter((c) => c.status === 'ended' || c.start + (c.duration || 45) * 60000 < now()).length,
    avgReply, weeks, byTopic, centres,
  };
}
export const getMember = (o, u) => db.get(P.member(o, u));
export const getCircle = (o, id) => db.get(P.circle(o, id));

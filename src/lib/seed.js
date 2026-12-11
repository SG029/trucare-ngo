// Sample data for DEMO mode only (never used with Firebase).
import { demoStore } from './demoDb';
import { demoAuth } from './demoAuth';
import { encryptText } from './crypto';
import { DEMO_PASSWORD } from './config';
import { sha } from './util';

const O = 'udaan';
const M = 60000; const H = 36e5; const D = 864e5;

export async function ensureDemoSeed(force = false) {
  if (!force && !demoStore.isEmpty()) return;
  if (force) demoStore.reset();
  const t = Date.now();
  const docs = {};
  const put = (p, d) => { docs[p] = d; };
  const today = (h, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.getTime(); };

  put(`orgs/${O}`, { name: 'Udaan NGO', city: 'Delhi', officeHours: { start: 9, end: 21 }, createdAt: t - 90 * D });

  const staff = [
    { id: 'st_ananya', email: 'ananya@demo.in', name: 'Ananya Sharma', role: 'counsellor', photo: '/img/counsellor-ananya.webp', centre: 'Delhi South', languages: ['English', 'Hindi'], online: true, bio: '6 years supporting teens with exam stress, friendships, and family conversations in English & Hindi.' },
    { id: 'st_meera', email: 'meera@demo.in', name: 'Meera Nair', role: 'counsellor', centre: 'Jaipur Centre', languages: ['English', 'Hindi', 'Malayalam'], online: true, bio: 'Youth counsellor focusing on friendships and self-esteem.' },
    { id: 'st_rohan', email: 'rohan@demo.in', name: 'Rohan Verma', role: 'counsellor', centre: 'Pune West', languages: ['English', 'Hindi', 'Marathi'], online: false, bio: 'School counsellor and peer-support trainer.' },
    { id: 'st_kavita', email: 'kavita@demo.in', name: 'Kavita Rao', role: 'safeguarding', centre: 'Delhi', languages: ['English', 'Hindi'], online: true, bio: 'Safeguarding lead, Udaan NGO.' },
  ];
  for (const s of staff) {
    const { id, email, ...rest } = s;
    put(`users/${id}`, { orgId: O, role: s.role });
    put(`orgs/${O}/members/${id}`, { ...rest, status: 'active', credential: { title: 'M.A. Counselling Psychology', institution: 'TISS Mumbai · 2019', regNo: 'RCI Reg: A04526-2019', fileName: 'credential.pdf' }, createdAt: t - 60 * D, lastSeen: t });
    await demoAuth.createDemoUser(id, email, DEMO_PASSWORD);
  }
  put(`orgs/${O}/members/st_zoya`, { role: 'counsellor', status: 'pending', name: 'Zoya Farooqui', centre: 'Lucknow Hub', languages: ['English', 'Hindi', 'Urdu'], online: false, credential: { title: 'M.Sc. Clinical Psychology', institution: 'Amity University · 2022', regNo: 'RCI Reg: A11872-2022', fileName: 'zoya-degree.pdf' }, createdAt: t - 2 * D });
  put('users/st_zoya', { orgId: O, role: 'counsellor' });
  put(`orgs/${O}/members/st_tanvi`, { role: 'counsellor', status: 'inactive', name: 'Tanvi Deshmukh', centre: 'Pune West', languages: ['English', 'Marathi'], online: false, credential: { title: 'M.A. Psychology', institution: 'SPPU · 2018' }, createdAt: t - 80 * D });

  put('users/ad_udaan', { orgId: O, role: 'admin' });
  put(`orgs/${O}/members/ad_udaan`, { role: 'admin', status: 'active', name: 'Udaan NGO', title: 'Programme Admin', createdAt: t - 90 * D });
  await demoAuth.createDemoUser('ad_udaan', 'admin@demo.in', DEMO_PASSWORD);

  // Codes
  const codes = [
    ['DEL014', 'Sarvodaya Vidyalaya, Delhi', '12-14', 50, 38, t + 110 * D, true],
    ['PUN015', 'Udaan Learning Hub, Pune', '15-18', 50, 46, t + 80 * D, true],
    ['JAI015', 'Asha Youth Centre, Jaipur', '15-18', 50, 21, t + 125 * D, true],
    ['LKO014', 'Navjyoti School, Lucknow', '12-14', 50, 50, t + 2 * D, true],
  ];
  codes.forEach(([c, centre, ageBand, maxUses, uses, expiresAt, active], i) => put(`inviteCodes/${c}`, { orgId: O, centre, ageBand, maxUses, uses, expiresAt, active, createdAt: t - (40 - i) * D }));

  // Kids
  const kids = [
    { id: 'kid_riya', alias: 'Sunny Otter', avatar: '🦦', ageBand: '15-18', counsellorId: 'st_ananya', code: 'PUN015', phone: '+919876543410' },
    { id: 'kid_cloud', alias: 'Quiet Cloud', avatar: '☁️', ageBand: '12-14', counsellorId: null, code: 'DEL014', phone: '+919712345822' },
    { id: 'kid_mango', alias: 'Bright Mango', avatar: '🥭', ageBand: '15-18', counsellorId: 'st_ananya', code: 'PUN015', phone: '+919187654105' },
    { id: 'kid_firefly', alias: 'Kind Firefly', avatar: '✨', ageBand: '12-14', counsellorId: null, code: 'DEL014', phone: '+919900112673' },
    { id: 'kid_sparrow', alias: 'Calm Sparrow', avatar: '🐦', ageBand: '15-18', counsellorId: 'st_ananya', code: 'JAI015', phone: '+919811122233' },
    { id: 'kid_lotus', alias: 'Gentle Lotus', avatar: '🌸', ageBand: '15-18', counsellorId: 'st_meera', code: 'JAI015', phone: '+919811133344' },
    { id: 'kid_banyan', alias: 'Brave Banyan', avatar: '🐢', ageBand: '12-14', counsellorId: null, code: 'DEL014', phone: '+919622233319', consent: 'declined' },
  ];
  const centreOf = Object.fromEntries(codes.map(([c, centre]) => [c, centre.split(',')[0]]));
  for (const [i, k] of kids.entries()) {
    const consent = k.consent || 'approved';
    put(`users/${k.id}`, { orgId: O, role: 'kid' });
    put(`orgs/${O}/members/${k.id}`, {
      role: 'kid', status: 'active', consentStatus: consent, alias: k.alias, avatar: k.avatar, ageBand: k.ageBand, language: 'en',
      counsellorId: k.counsellorId, counsellorName: k.counsellorId ? staff.find((s) => s.id === k.counsellorId).name : null,
      inviteCode: k.code, centre: centreOf[k.code], createdAt: t - (30 - i) * D, lastSeen: t - i * 13 * H, consentAt: t - (29 - i) * D,
    });
    put(`orgs/${O}/consents/${k.id}`, { kidUid: k.id, alias: k.alias, guardianPhone: k.phone, relation: 'Mother', method: 'SMS OTP', status: consent, updatedAt: t - (29 - i) * D - i * 3 * H });
  }
  put(`orgs/${O}/private/kid_riya`, { encName: await encryptText('Riya', DEMO_PASSWORD), dob: '2010-08-14', guardianPhone: '+919876543410', guardianRelation: 'Mother', createdAt: t - 30 * D });
  await demoAuth.createDemoUser('kid_riya', 'riya@demo.in', DEMO_PASSWORD);

  // Talk requests (waiting + history for charts)
  put(`orgs/${O}/talkRequests/r1`, { kidUid: 'kid_cloud', alias: 'Quiet Cloud', avatar: '☁️', ageBand: '12-14', reason: 'Requested 1:1 text chat · Feeling low', status: 'waiting', createdAt: t - 9 * M });
  put(`orgs/${O}/talkRequests/r2`, { kidUid: 'kid_mango', alias: 'Bright Mango', avatar: '🥭', ageBand: '15-18', reason: 'Follow-up from Friendships circle', status: 'waiting', createdAt: t - 17 * M });
  put(`orgs/${O}/talkRequests/r3`, { kidUid: 'kid_firefly', alias: 'Kind Firefly', avatar: '✨', ageBand: '12-14', reason: 'Requested 1:1 text chat · Family', status: 'waiting', createdAt: t - 2 * M });
  for (let i = 0; i < 46; i++) {
    const created = t - (2 + (i * 47) % (48 * 24)) * H - (i % 7) * D;
    put(`orgs/${O}/talkRequests/h${i}`, { kidUid: kids[i % kids.length].id, alias: kids[i % kids.length].alias, avatar: kids[i % kids.length].avatar, ageBand: kids[i % kids.length].ageBand, reason: 'Requested 1:1 text chat', status: 'claimed', claimedBy: 'st_ananya', createdAt: created, claimedAt: created + (3 + (i % 9)) * M });
  }

  // Chats
  const chat = (kid, cid, msgs) => {
    const k = kids.find((x) => x.id === kid); const c = staff.find((s) => s.id === cid);
    const last = msgs[msgs.length - 1];
    put(`orgs/${O}/chats/${kid}`, { kidUid: kid, alias: k.alias, avatar: k.avatar, ageBand: k.ageBand, counsellorId: cid, counsellorName: c.name, lastText: last[1], lastAt: t - last[2] * M, lastBy: last[0], unreadForKid: 0, unreadForStaff: last[0] === 'kid' ? 1 : 0, createdAt: t - 10 * D });
    msgs.forEach(([role, text, minsAgo], i) => put(`orgs/${O}/chats/${kid}/messages/m${i}`, { uid: role === 'kid' ? kid : cid, role, text, at: t - minsAgo * M, name: role === 'kid' ? null : c.name }));
  };
  chat('kid_riya', 'st_ananya', [
    ['staff', 'Hi Sunny Otter! Good to hear from you today. How are things feeling after this week’s classes?', 42],
    ['kid', 'A little overwhelmed with maths revision, honestly. Everyone seems so ahead.', 40],
    ['staff', 'That makes total sense. Let’s break it into one small step together — no rush at all.', 39],
  ]);
  chat('kid_sparrow', 'st_ananya', [
    ['staff', 'Thank you for listening in the circle today, Calm Sparrow.', 300],
    ['kid', 'Thank you for listening to me today.', 280],
  ]);
  chat('kid_mango', 'st_ananya', [['staff', 'Booked audio session for Thursday — see you then!', 1500]]);

  put(`orgs/${O}/notes/n1`, { kidUid: 'kid_riya', authorId: 'st_ananya', authorName: 'Ananya Sharma', text: 'Responded well to 4-4-4 breathing before mock maths test.', createdAt: t - 3 * D });

  // Availability
  const slots = { mon: ['14:00', '17:00'], tue: ['11:00', '16:00'], wed: ['14:00', '16:00', '17:00'], thu: ['11:00', '16:00', '16:30'], fri: ['14:00', '16:00', '17:00'], sat: ['11:00', '17:00'], sun: ['16:00'] };
  put(`orgs/${O}/availability/st_ananya`, { slotLength: 30, breakMin: 10, languages: ['English', 'Hindi'], slots });
  put(`orgs/${O}/availability/st_meera`, { slotLength: 30, breakMin: 10, languages: ['English', 'Hindi', 'Malayalam'], slots: { mon: ['16:00'], wed: ['16:00', '17:00'], fri: ['11:00'] } });

  // Bookings
  const tomorrow1630 = today(16, 30) + D;
  put(`orgs/${O}/bookings/b1`, { kidUid: 'kid_riya', alias: 'Sunny Otter', avatar: '🦦', counsellorId: 'st_ananya', counsellorName: 'Ananya Sharma', start: tomorrow1630, duration: 30, mode: 'audio', reminder: true, status: 'confirmed', createdAt: t - D });
  put(`orgs/${O}/takenSlots/st_ananya_${tomorrow1630}`, { counsellorId: 'st_ananya', start: tomorrow1630, kidUid: 'kid_riya' });
  put(`orgs/${O}/takenSlots/st_ananya_${today(16) + 2 * D}`, { counsellorId: 'st_ananya', start: today(16) + 2 * D, kidUid: 'kid_mango' });
  put(`orgs/${O}/bookings/b2`, { kidUid: 'kid_mango', alias: 'Bright Mango', avatar: '🥭', counsellorId: 'st_ananya', counsellorName: 'Ananya Sharma', start: today(16) + 2 * D, duration: 30, mode: 'audio', reminder: true, status: 'confirmed', createdAt: t - D });

  // Circles
  const circles = [
    { id: 'c_live', topic: 'friends', title: 'Making real friends & setting boundaries', ageBand: '15-18', hostId: 'st_meera', hostName: 'Meera Nair', start: t - 5 * M, duration: 45, maxSpots: 8, status: 'live', rsvps: ['kid_riya', 'kid_sparrow', 'kid_mango', 'kid_lotus'], description: 'Sometimes it feels hard to tell who actually has your back, or how to say no when a friend pushes too far. In this small group, we talk openly about what healthy friendships feel like and how to handle awkward moments without losing yourself.' },
    { id: 'c_exam', topic: 'exam', title: 'Board-exam calm', ageBand: '15-18', hostId: 'st_ananya', hostName: 'Ananya Sharma', start: t + 2 * H + 20 * M, duration: 45, maxSpots: 8, status: 'scheduled', rsvps: ['kid_riya', 'kid_mango', 'kid_sparrow', 'kid_lotus', 'x1'], description: 'Practical ways to handle exam pressure: planning one small step, sleep, and what to do when your mind races the night before.' },
    { id: 'c_low', topic: 'low', title: 'Gentle resets', ageBand: '15-18', hostId: 'st_ananya', hostName: 'Ananya Sharma', start: today(11) + 3 * D, duration: 45, maxSpots: 8, status: 'scheduled', rsvps: ['kid_sparrow', 'x2', 'x3'], description: 'A quiet circle for days when everything feels heavy. Listen, share if you like, and leave with one gentle idea.' },
    { id: 'c_family', topic: 'family', title: 'Talking with parents', ageBand: '15-18', hostId: 'st_rohan', hostName: 'Rohan Verma', start: today(17) + D, duration: 45, maxSpots: 8, status: 'scheduled', rsvps: ['a', 'b', 'c', 'd', 'e', 'f'], description: 'How to start hard conversations at home — and what to do when they don’t go well.' },
    { id: 'c_wins', topic: 'wins', title: 'Sunday small wins', ageBand: '15-18', hostId: 'st_meera', hostName: 'Meera Nair', start: today(17) + 4 * D, duration: 45, maxSpots: 8, status: 'scheduled', rsvps: ['a', 'b', 'c', 'd'], description: 'Share one small thing that went right this week. Celebrating little wins builds real confidence.' },
    { id: 'c_mock', topic: 'exam', title: 'Mock-test prep', ageBand: '15-18', hostId: 'st_rohan', hostName: 'Rohan Verma', start: today(18, 30) + 5 * D, duration: 45, maxSpots: 8, status: 'scheduled', rsvps: ['a', 'b'], description: 'Tips for turning mock-test results into a calm study plan.' },
    { id: 'c_young', topic: 'friends', title: 'Real friendships', ageBand: '12-14', hostId: 'st_ananya', hostName: 'Ananya Sharma', start: today(19) + D, duration: 45, maxSpots: 8, status: 'scheduled', rsvps: ['kid_cloud', 'kid_firefly', 'a', 'b'], description: 'What makes a good friend? A circle for 12–14 year olds.' },
    { id: 'c_past1', topic: 'friends', title: 'Real friendships', ageBand: '15-18', hostId: 'st_ananya', hostName: 'Ananya Sharma', start: t - 3 * D, duration: 45, maxSpots: 8, status: 'ended', rsvps: ['kid_lotus', 'kid_mango', 'a', 'b', 'c', 'd'], attended: 6, description: '' },
    { id: 'c_past2', topic: 'wins', title: 'Sunday small wins', ageBand: '15-18', hostId: 'st_ananya', hostName: 'Ananya Sharma', start: t - 5 * D, duration: 45, maxSpots: 8, status: 'ended', rsvps: ['kid_sparrow', 'a', 'b', 'c', 'd', 'e', 'f'], attended: 7, description: '' },
  ];
  const info = Object.fromEntries(kids.map((k) => [k.id, { alias: k.alias, avatar: k.avatar }]));
  for (let w = 1; w <= 6; w++) {
    ['exam', 'friends', 'family', 'wins', 'low'].forEach((topic, j) => {
      if ((w + j) % 2 === 0 || topic === 'exam') circles.push({ id: `c_h${w}${j}`, topic, title: 'Past circle', ageBand: j % 2 ? '12-14' : '15-18', hostId: 'st_ananya', hostName: 'Ananya Sharma', start: t - w * 7 * D - j * D, duration: 45, maxSpots: 8, status: 'ended', rsvps: [], hidden: true });
    });
  }
  circles.forEach(({ id, ...c }) => put(`orgs/${O}/circles/${id}`, { ...c, rsvpInfo: Object.fromEntries(c.rsvps.filter((r) => info[r]).map((r) => [r, info[r]])), createdAt: t - 10 * D }));
  // live circle participants + messages
  [['kid_sparrow', 'Calm Sparrow', '🐦'], ['kid_lotus', 'Gentle Lotus', '🌸'], ['kid_mango', 'Bright Mango', '🥭'], ['kid_firefly', 'Kind Firefly', '✨']].forEach(([id, alias, avatar], i) => put(`orgs/${O}/circles/c_live/participants/${id}`, { alias, avatar, mode: 'text', joinedAt: t - (5 - i) * M, present: true, muted: false, removed: false }));
  const cm = [['st_meera', 'Meera', null, 'staff', 'Welcome everyone! Let’s start light: what’s one thing that makes a friend feel safe to be around?', 4],
    ['kid_sparrow', 'Calm Sparrow', '🐦', 'kid', 'When they don’t make fun of you in front of others just to get laughs.', 3],
    ['kid_lotus', 'Gentle Lotus', '🌸', 'kid', 'Yes! And when you can sit quietly together without it being awkward.', 2]];
  cm.forEach(([uid, alias, avatar, role, text, ago], i) => put(`orgs/${O}/circles/c_live/messages/m${i}`, { uid, alias, avatar, role, text, at: t - ago * M }));

  // Raised hands
  put(`orgs/${O}/raisedHands/h1`, { circleId: 'c_past1', circleTitle: 'Real friendships', topic: 'friends', hostId: 'st_ananya', kidUid: 'kid_lotus', alias: 'Gentle Lotus', avatar: '🌸', status: 'new', createdAt: t - 3 * D + 30 * M });
  put(`orgs/${O}/raisedHands/h2`, { circleId: 'c_past1', circleTitle: 'Real friendships', topic: 'friends', hostId: 'st_ananya', kidUid: 'kid_mango', alias: 'Bright Mango', avatar: '🥭', status: 'messaged', createdAt: t - 3 * D + 25 * M });
  put(`orgs/${O}/raisedHands/h3`, { circleId: 'c_past2', circleTitle: 'Sunday small wins', topic: 'wins', hostId: 'st_ananya', kidUid: 'kid_sparrow', alias: 'Calm Sparrow', avatar: '🐦', status: 'done', createdAt: t - 5 * D + 22 * M });
  put(`orgs/${O}/raisedHands/h4`, { circleId: 'c_exam', circleTitle: 'Board-exam calm', topic: 'exam', hostId: 'st_ananya', kidUid: 'kid_riya', alias: 'Sunny Otter', avatar: '🦦', status: 'new', createdAt: t - 50 * M });

  // Concerns
  put(`orgs/${O}/concerns/cn1`, { kidUid: 'kid_mango', alias: 'Bright Mango', avatar: '🥭', ageBand: '15-18', category: 'Possible abuse', urgency: 'Urgent', description: 'During our 1:1 chat, Bright Mango shared that an older relative has been locking them in a room and hitting them when test marks drop. They asked not to tell their parents yet out of fear of escalation at home.', excerpt: [{ who: 'Bright Mango', text: 'When my uncle saw my mock score, he locked the door and hit me with a belt again. Please don’t tell my home.', at: t - 28 * M }, { who: 'Ananya Sharma', text: 'I’m so glad you told me. You are not in trouble, and we will figure out a safe step together.', at: t - 26 * M }], raisedBy: 'st_ananya', raisedByName: 'Ananya Sharma', status: 'new', actions: [], legal: null, createdAt: t - 20 * M });
  put(`orgs/${O}/concerns/cn2`, { kidUid: 'kid_cloud', alias: 'Quiet Cloud', avatar: '☁️', ageBand: '12-14', category: 'Risk of harm', urgency: 'Today', description: 'Quiet Cloud mentioned not eating lunch for several days and feeling “invisible” at school.', excerpt: [], raisedBy: 'st_meera', raisedByName: 'Meera Nair', status: 'new', actions: [], legal: null, createdAt: t - 2 * H });
  put(`orgs/${O}/concerns/cn3`, { kidUid: 'kid_sparrow', alias: 'Calm Sparrow', avatar: '🐦', ageBand: '15-18', category: 'Risk of harm', urgency: 'This week', description: 'Mentioned being pressured by older students to skip classes.', excerpt: [], raisedBy: 'st_rohan', raisedByName: 'Rohan Verma', status: 'in_progress', actions: [{ by: 'Kavita Rao', text: 'Spoke with school coordinator; follow-up planned Friday.', at: t - D }], legal: null, createdAt: t - 2 * D });
  put(`orgs/${O}/concerns/cn4`, { kidUid: 'kid_firefly', alias: 'Kind Firefly', avatar: '✨', ageBand: '12-14', category: 'Other', urgency: 'Today', description: 'Asked how to block someone who keeps messaging on another app.', excerpt: [], raisedBy: 'st_ananya', raisedByName: 'Ananya Sharma', status: 'in_progress', actions: [], legal: null, createdAt: t - 3 * D });
  put(`orgs/${O}/concerns/cn5`, { kidUid: 'kid_lotus', alias: 'Gentle Lotus', avatar: '🌸', ageBand: '15-18', category: 'Other', urgency: 'This week', description: 'Worried about a friend; resolved after a check-in.', excerpt: [], raisedBy: 'st_meera', raisedByName: 'Meera Nair', status: 'closed', actions: [{ by: 'Kavita Rao', text: 'Checked in, no further action needed.', at: t - 7 * D }], legal: { decision: 'not_required', reason: 'No safeguarding risk to the child', date: t - 7 * D }, createdAt: t - 8 * D });

  // Audit
  [['st_kavita', 'Kavita Rao', 'safeguarding', 'kid_mango', 'Bright Mango', 'Concern detail', 5], ['st_ananya', 'Ananya Sharma', 'counsellor', 'kid_riya', 'Sunny Otter', 'My kids + chat', 20], ['st_meera', 'Meera Nair', 'counsellor', 'kid_cloud', 'Quiet Cloud', 'Waiting queue', 160], ['st_rohan', 'Rohan Verma', 'counsellor', 'kid_sparrow', 'Calm Sparrow', 'My kids + chat', 2 * 24 * 60]]
    .forEach(([actorId, actorName, actorRole, kidUid, alias, screen, ago], i) => put(`orgs/${O}/audit/a${i}`, { actorId, actorName, actorRole, kidUid, alias, screen, at: t - ago * M }));

  // Data requests
  put(`orgs/${O}/dataRequests/d1`, { kidUid: 'kid_banyan', alias: 'Brave Banyan', type: 'delete', status: 'submitted', createdAt: t - 5 * H, dueAt: t + 43 * H });
  put(`orgs/${O}/dataRequests/d2`, { kidUid: 'kid_lotus', alias: 'Gentle Lotus', type: 'export', status: 'done', createdAt: t - 3 * D, dueAt: t - D });

  // Guardian index for demo guardian data page (phone 98765 43410)
  put(`guardianIndex/${(await sha('9876543410')).slice(0, 24)}`, { kids: [{ orgId: O, kidUid: 'kid_riya' }] });

  demoStore.bulk(docs);
}

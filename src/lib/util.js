export const ADJ = ['Sunny', 'Quiet', 'Bright', 'Kind', 'Calm', 'Gentle', 'Brave', 'Happy', 'Cosy', 'Golden', 'Swift', 'Little', 'Soft', 'Warm', 'Lucky', 'Clever'];
export const NOUN = ['Otter', 'Cloud', 'Mango', 'Firefly', 'Sparrow', 'Lotus', 'Banyan', 'Finch', 'Panda', 'Koala', 'Comet', 'Pebble', 'Maple', 'Robin', 'Dolphin', 'Tulsi'];
export const randomAlias = () => `${ADJ[Math.floor(Math.random() * ADJ.length)]} ${NOUN[Math.floor(Math.random() * NOUN.length)]}`;

export const AVATARS = ['🐻', '🌱', '⭐', '🐦', '🌵', '☀️', '🦊', '🔥', '🦦', '☁️', '🥭', '✨', '🌸', '🐢', '🦋', '🌈'];
export const AVATAR_BG = {
  '🐻': 'bg-card-peach', '🌱': 'bg-tertiary-container', '⭐': 'bg-secondary-container', '🐦': 'bg-tertiary-container',
  '🌵': 'bg-tertiary-container', '☀️': 'bg-secondary-container', '🦊': 'bg-card-peach', '🔥': 'bg-secondary-container',
  '🦦': 'bg-card-peach', '☁️': 'bg-surface-container', '🥭': 'bg-tertiary-container', '✨': 'bg-secondary-container',
  '🌸': 'bg-card-peach', '🐢': 'bg-tertiary-container', '🦋': 'bg-secondary-container', '🌈': 'bg-card-peach',
};

export const TOPICS = [
  { id: 'exam', label: 'Exam stress', chip: 'bg-secondary-container text-on-secondary-container', img: '/img/teen-cushion.webp' },
  { id: 'friends', label: 'Friendships', chip: 'bg-card-peach text-on-primary-container', img: '/img/teen-waving.webp' },
  { id: 'family', label: 'Family', chip: 'bg-primary-container text-on-primary-container', img: '/img/sunrise.webp' },
  { id: 'low', label: 'Feeling low', chip: 'bg-tertiary-container text-on-tertiary-container', img: '/img/sunrise.webp' },
  { id: 'wins', label: 'Small wins', chip: 'bg-tertiary-container text-on-tertiary-container', img: '/img/teen-cushion.webp' },
];
export const topicOf = (id) => TOPICS.find((t) => t.id === id) || TOPICS[0];

export const AGE_BANDS = { '12-14': 'Ages 12–14', '15-18': 'Ages 15–18' };
export function ageFromDob(dob) {
  const d = new Date(dob); const n = new Date();
  let a = n.getFullYear() - d.getFullYear();
  if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--;
  return a;
}
export const bandForAge = (a) => (a <= 14 ? '12-14' : '15-18');

// ---- time ----
const pad = (n) => String(n).padStart(2, '0');
export function fmtTime(ms) {
  const d = new Date(ms);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).replace('am', 'AM').replace('pm', 'PM');
}
export function isSameDay(a, b) { const x = new Date(a); const y = new Date(b); return x.toDateString() === y.toDateString(); }
export function fmtDay(ms) {
  const now = Date.now();
  if (isSameDay(ms, now)) return 'Today';
  if (isSameDay(ms, now + 864e5)) return 'Tomorrow';
  if (isSameDay(ms, now - 864e5)) return 'Yesterday';
  return new Date(ms).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}
export const fmtWhen = (ms) => `${fmtDay(ms)} · ${fmtTime(ms)}`;
export const fmtDate = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export function ago(ms) {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}
export const minsSince = (ms) => Math.max(0, Math.floor((Date.now() - ms) / 60000));
export const toDateInput = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const toTimeInput = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const DAY_LABEL = { sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat' };

export function maskPhone(p = '') {
  const d = p.replace(/\D/g, '').slice(-10);
  if (d.length < 10) return p;
  return `+91 ${d.slice(0, 2)}••• ••${d.slice(7)}`;
}
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

export function downloadFile(filename, content, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function downloadIcs({ title, start, duration, description = '' }) {
  const f = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TruCare//EN', 'BEGIN:VEVENT',
    `UID:${start}-${Math.random().toString(36).slice(2)}@trucare`, `DTSTAMP:${f(Date.now())}`,
    `DTSTART:${f(start)}`, `DTEND:${f(start + duration * 60000)}`, `SUMMARY:${title}`, `DESCRIPTION:${description}`,
    'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  downloadFile('trucare-reminder.ics', ics, 'text/calendar');
}

export function friendlyAuthError(e) {
  const c = e?.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'That email and password don’t match. Try again?';
  if (c.includes('email-already-in-use')) return 'This email already has an account. Try logging in instead.';
  if (c.includes('weak-password')) return 'Please choose a stronger password (8+ characters with a number).';
  if (c.includes('invalid-email')) return 'That email doesn’t look right.';
  if (c.includes('too-many-requests')) return 'Too many tries. Please wait a few minutes.';
  if (c.includes('network')) return 'You seem to be offline. Check your connection.';
  if (c.includes('permission-denied')) return 'You don’t have permission to do that.';
  return e?.message || 'Something went wrong. Please try again.';
}

export const cx = (...a) => a.filter(Boolean).join(' ');

export async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

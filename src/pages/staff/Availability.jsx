import { useEffect, useMemo, useState } from 'react';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { saveAvailability, watchAvailability, watchCounsellorBookings } from '../../lib/api';
import { DAYS, cx } from '../../lib/util';
import { Button, Card, useToast } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

const HOURS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
const LANGS = ['English', 'Hindi', 'Marathi', 'Bengali', 'Tamil', 'Urdu', 'Malayalam'];
const label = (hm) => { const [h] = hm.split(':').map(Number); return `${h % 12 || 12}:00 ${h >= 12 ? 'PM' : 'AM'}`; };

export default function Availability() {
  const { member, orgId } = useSession();
  const remote = useWatch((cb) => watchAvailability(orgId, member.id, cb), [orgId, member.id], null);
  const bookings = useWatch((cb) => watchCounsellorBookings(orgId, member.id, cb), [orgId, member.id], []);
  const [a, setA] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [drag, setDrag] = useState(null); // 'add' | 'remove'
  const [toast, showToast] = useToast();
  useEffect(() => { if (remote && !dirty) setA(remote); }, [remote]); // eslint-disable-line

  // Next 7 days starting today. Slots repeat weekly by weekday; bookings show on their actual date.
  const week = useMemo(() => [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; }), []);
  if (!a) return null;

  const has = (day, hm) => (a.slots[day] || []).some((s) => s.slice(0, 2) === hm.slice(0, 2));
  const toggle = (day, hm, mode) => {
    const cur = a.slots[day] || [];
    const on = has(day, hm);
    const want = mode ? mode === 'add' : !on;
    if (want === on) return;
    const next = want ? [...cur, hm].sort() : cur.filter((s) => s.slice(0, 2) !== hm.slice(0, 2));
    setA({ ...a, slots: { ...a.slots, [day]: next } }); setDirty(true);
  };
  const bookingAt = (d, hm) => bookings.find((b) => { const x = new Date(b.start); return x.toDateString() === d.toDateString() && String(x.getHours()).padStart(2, '0') === hm.slice(0, 2); });

  return (
    <>
      <PageHeader title="Availability" sub="The next 7 days. Click or drag to open 1:1 slots — they repeat every week on the same weekday.">
        <span className="flex items-center gap-4 font-label text-label-sm"><span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary" />Booked</span><span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-card-peach border border-outline" />Open</span></span>
        <Button disabled={!dirty} onClick={async () => { await saveAvailability(orgId, member.id, a); setDirty(false); showToast('Availability saved'); }}>Save changes</Button>
      </PageHeader>
      <div className="p-8 flex flex-col gap-5" onMouseUp={() => setDrag(null)} onMouseLeave={() => setDrag(null)}>
        <Card className="px-5 py-3 flex flex-wrap items-center gap-6">
          <span className="flex items-center gap-2 font-label text-label-sm text-on-surface-variant">Session length
            <span className="inline-flex p-1 rounded-full bg-surface-container">{[20, 30, 45].map((n) => <button key={n} type="button" onClick={() => { setA({ ...a, slotLength: n }); setDirty(true); }} className={cx('px-3 py-1 rounded-full font-label text-label-sm', a.slotLength === n ? 'bg-primary text-on-primary' : '')}>{n} min</button>)}</span>
          </span>
          <span className="flex items-center gap-2 font-label text-label-sm text-on-surface-variant">Break
            <select value={a.breakMin} onChange={(e) => { setA({ ...a, breakMin: Number(e.target.value) }); setDirty(true); }} className="rounded-full bg-surface-container border-0 py-1 pl-3 pr-8 font-label text-label-sm focus:ring-primary">{[0, 5, 10, 15].map((n) => <option key={n} value={n}>{n} min between sessions</option>)}</select>
          </span>
          <span className="flex items-center gap-2 font-label text-label-sm text-on-surface-variant ml-auto">Languages
            {LANGS.map((l) => { const on = a.languages.includes(l); return <button key={l} type="button" onClick={() => { setA({ ...a, languages: on ? a.languages.filter((x) => x !== l) : [...a.languages, l] }); setDirty(true); }} className={cx('px-2.5 py-1 rounded-full font-label text-label-sm', on ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container')}>{l}{on && ' ✓'}</button>; })}
          </span>
        </Card>
        <Card className="overflow-hidden select-none">
          <div className="grid grid-cols-[90px_repeat(7,1fr)] bg-card-peach/70 font-label text-label-sm text-on-surface-variant">
            <div className="px-4 py-3">Time</div>
            {week.map((d) => <div key={d} className="px-2 py-3 text-center">{d.toLocaleDateString('en-IN', { weekday: 'short' })} {d.getDate()}</div>)}
          </div>
          {HOURS.map((hm) => (
            <div key={hm} className="grid grid-cols-[90px_repeat(7,1fr)] border-t border-outline-variant">
              <div className="px-4 py-2 font-label text-label-sm text-on-surface-variant flex items-center">{label(hm)}</div>
              {week.map((d) => {
                const day = DAYS[d.getDay()]; const on = has(day, hm); const b = bookingAt(d, hm);
                return (
                  <div key={day} className="p-1 border-l border-outline-variant">
                    {b ? <div className="h-10 rounded-md bg-primary text-on-primary font-label text-label-sm px-2 flex items-center truncate" title={`${b.alias} · ${b.mode}`}>{b.alias}</div>
                      : (
                        <button type="button" aria-pressed={on} aria-label={`${day} ${label(hm)} ${on ? 'open' : 'closed'}`}
                          onMouseDown={() => { const m = on ? 'remove' : 'add'; setDrag(m); toggle(day, hm, m); }} onMouseEnter={() => drag && toggle(day, hm, drag)}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(day, hm); } }}
                          className={cx('w-full h-10 rounded-md font-label text-label-sm transition-colors', on ? 'bg-card-peach text-on-primary-container border border-outline' : 'hover:bg-surface-container')}>{on ? 'Open' : ''}</button>
                      )}
                  </div>
                );
              })}
            </div>
          ))}
        </Card>
      </div>
      {toast}
    </>
  );
}
import { useMemo, useState } from 'react';
import { useSession } from '../../lib/session';
import { useStaffList, useWatch } from '../../lib/hooks';
import { cancelBooking, createBooking, watchAvailability, watchKidBookings, watchTakenSlots } from '../../lib/api';
import { DAYS, cx, downloadIcs, fmtWhen } from '../../lib/util';
import { Alert, Badge, Button, Card, Checkbox, Icon, Select, StaffAvatar } from '../../components/ui';

const MODES = [
  { id: 'chat', label: 'Chat', desc: 'Text messages only', icon: 'chat_bubble' },
  { id: 'audio', label: 'Audio', desc: 'Voice call inside TruCare', icon: 'mic' },
  { id: 'video', label: 'Video', desc: 'Camera optional', icon: 'videocam' },
];

export default function Book() {
  const { member, orgId } = useSession();
  const staff = useStaffList(orgId);
  const [cid, setCid] = useState(member.counsellorId || '');
  const counsellor = staff.find((s) => s.id === (cid || member.counsellorId)) || staff[0];
  const avail = useWatch((cb) => watchAvailability(orgId, counsellor.id, cb), [orgId, counsellor?.id], null);
  const taken = useWatch((cb) => watchTakenSlots(orgId, counsellor.id, cb), [orgId, counsellor?.id], []);
  const mine = useWatch((cb) => watchKidBookings(orgId, member.id, cb), [orgId, member.id], []);
  const [dayIdx, setDayIdx] = useState(0);
  const [slot, setSlot] = useState(null);
  const [mode, setMode] = useState('chat');
  const [reminder, setReminder] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);

  const days = useMemo(() => [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; }), []);
  const slotsFor = (d) => {
    const key = DAYS[d.getDay()];
    return (avail?.slots?.[key] || []).map((hm) => { const [h, m] = hm.split(':').map(Number); const x = new Date(d); x.setHours(h, m, 0, 0); return x.getTime(); })
      .sort((a, b) => a - b)
      .map((start) => ({ start, booked: taken.some((b) => b.start === start), past: start < Date.now() + 30 * 60000 }));
  };
  const daySlots = slotsFor(days[dayIdx]);

  async function confirm() {
    setErr(''); setBusy(true);
    try {
      await createBooking(orgId, member, counsellor, { start: slot, mode, reminder, duration: avail?.slotLength || 30 });
      setDone({ start: slot, mode });
      if (reminder) downloadIcs({ title: `TruCare ${mode} session`, start: slot, duration: avail?.slotLength || 30, description: 'Your private session on TruCare. Open the app a few minutes early.' });
      setSlot(null);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  if (!counsellor) return <Card className="p-10"><p>No counsellors are available to book yet.</p></Card>;
  return (
    <div className="flex flex-col gap-6 animate-pop-in">
      <div className="flex items-center gap-3">
        <Button to="/app/talk" variant="ghost" size="sm" icon="arrow_back">Back to chat</Button>
      </div>
      <h1 className="font-headline text-headline-lg">Book a 1:1 session</h1>
      <div className="grid grid-cols-12 gap-6 items-start">
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <Card className="p-5 flex items-center gap-4">
            <StaffAvatar person={counsellor} size="lg" />
            <div className="flex-1">
              <p className="font-label text-label-sm text-on-surface-variant">Counsellor</p>
              <p className="font-headline text-title-lg">{counsellor.name}</p>
              <p className="font-body text-body-sm text-on-surface-variant">{avail?.slotLength || 30}-minute private session</p>
            </div>
            {staff.length > 1 && (
              <Select aria-label="Choose counsellor" value={counsellor.id} onChange={(e) => { setCid(e.target.value); setSlot(null); }} className="!min-h-[38px] !py-1 text-body-sm w-40">
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            )}
          </Card>
          <Card className="p-5 flex flex-col gap-3">
            <p className="font-label text-label-md">How would you like to talk?</p>
            {MODES.map((m) => (
              <button key={m.id} type="button" onClick={() => setMode(m.id)} aria-pressed={mode === m.id}
                className={cx('flex items-center gap-3 px-4 py-3.5 rounded-md border-2 text-left transition-colors', mode === m.id ? 'border-primary bg-card-peach' : 'border-outline-variant hover:bg-surface-container')}>
                <Icon name={m.icon} className="text-on-surface-variant" />
                <span className="flex-1"><span className="block font-headline text-title-lg">{m.label}</span><span className="font-body text-body-sm text-on-surface-variant">{m.desc}</span></span>
                {mode === m.id && <Icon name="check_circle" className="text-primary" />}
              </button>
            ))}
            {mode !== 'chat' && <p className="font-body text-label-sm text-on-surface-variant">In-app {mode} calls are coming soon. Until then, your counsellor will meet you in your TruCare chat at this time and can arrange a call through your NGO.</p>}
          </Card>
        </div>
        <Card className="col-span-12 lg:col-span-7 p-6 flex flex-col gap-5">
          <div>
            <p className="font-label text-label-md mb-3">Pick a day</p>
            <div className="grid grid-cols-7 gap-2">
              {days.map((d, i) => {
                const has = slotsFor(d).some((s) => !s.booked && !s.past);
                return (
                  <button key={i} type="button" onClick={() => { setDayIdx(i); setSlot(null); }} aria-pressed={dayIdx === i}
                    className={cx('rounded-md py-2.5 flex flex-col items-center border transition-colors', dayIdx === i ? 'bg-primary border-primary text-on-primary' : 'bg-surface-container-low border-outline-variant hover:bg-surface-container', !has && dayIdx !== i && 'opacity-60')}>
                    <span className="font-label text-label-sm">{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                    <span className="font-headline text-title-lg">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="font-label text-label-md mb-3">Available times</p>
            {daySlots.length === 0 ? <p className="font-body text-body-sm text-on-surface-variant">No open slots this day — try another day.</p> : (
              <div className="grid grid-cols-3 gap-2.5">
                {daySlots.map((s) => {
                  const off = s.booked || s.past;
                  return (
                    <button key={s.start} type="button" disabled={off} onClick={() => setSlot(s.start)} aria-pressed={slot === s.start}
                      className={cx('h-11 rounded-full font-label text-label-md border transition-colors', slot === s.start ? 'bg-primary border-primary text-on-primary' : off ? 'bg-surface-container border-transparent text-on-surface-variant/60 line-through' : 'bg-surface border-outline hover:bg-card-peach')}>
                      {new Date(s.start).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toUpperCase()}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="bg-card-peach rounded-md p-5 flex flex-col gap-3">
            <p className="font-label text-label-sm text-on-surface-variant">Your booking summary</p>
            <p className="font-headline text-title-lg">{slot ? `${MODES.find((m) => m.id === mode).label} with ${counsellor.name} · ${fmtWhen(slot)}` : 'Pick a time to continue'}</p>
            <Checkbox checked={reminder} onChange={setReminder}>Add a reminder to my calendar (15 minutes before)</Checkbox>
            {err && <Alert tone="red" icon="error">{err}</Alert>}
            <Button size="lg" disabled={!slot} loading={busy} onClick={confirm}>Confirm booking</Button>
          </div>
          {done && <Alert tone="sage" icon="event_available">Booked! {MODES.find((m) => m.id === done.mode).label} session on {fmtWhen(done.start)}. {reminder && 'A calendar reminder was downloaded.'}</Alert>}
        </Card>
      </div>
      {mine.length > 0 && (
        <Card className="p-6 flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Your sessions</h2>
          {mine.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-3 bg-surface rounded-md px-4 py-3">
              <span className="font-label text-label-md">{fmtWhen(b.start)} · <span className="capitalize">{b.mode}</span> with {b.counsellorName}</span>
              <span className="flex items-center gap-2"><Badge tone="sage">Confirmed</Badge><Button size="sm" variant="ghost" onClick={() => cancelBooking(orgId, b)}>Cancel</Button></span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

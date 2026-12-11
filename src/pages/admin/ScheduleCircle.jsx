import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useStaffList, useWatch } from '../../lib/hooks';
import { createCircle, watchAvailability } from '../../lib/api';
import { AGE_BANDS, DAYS, DAY_LABEL, TOPICS, cx, fmtWhen, toDateInput, topicOf } from '../../lib/util';
import { Alert, Badge, Button, Card, Field, Icon, Input, Select, StaffAvatar, Textarea, Toggle } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

export default function ScheduleCircle() {
  const { orgId } = useSession();
  const nav = useNavigate();
  const staff = useStaffList(orgId);
  const tomorrow = Date.now() + 864e5;
  const [f, setF] = useState({ topic: 'exam', title: '', description: '', ageBand: '15-18', hostId: '', date: toDateInput(tomorrow), time: '17:00', duration: 45, maxSpots: 8, repeat: false, weeks: 6 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const host = staff.find((s) => s.id === f.hostId);
  const avail = useWatch((cb) => watchAvailability(orgId, host.id, cb), [orgId, host?.id], null);
  const start = new Date(`${f.date}T${f.time}`).getTime();
  const availText = avail ? Object.entries(avail.slots || {}).filter(([, v]) => v.length).map(([d]) => DAY_LABEL[d]).join(', ') : '';

  async function publish() {
    setErr('');
    if (!f.title.trim()) { setErr('Give the circle a title.'); return; }
    if (!staff.length) { setErr('Approve a counsellor first so they can host.'); return; }
    if (!host) { setErr('Choose which counsellor will host this circle.'); return; }
    if (start < Date.now()) { setErr('Pick a time in the future.'); return; }
    setBusy(true);
    const n = f.repeat ? Number(f.weeks) : 1;
    for (let i = 0; i < n; i++) {
      await createCircle(orgId, { topic: f.topic, title: f.title.trim(), description: f.description.trim(), ageBand: f.ageBand, hostId: host.id, hostName: host.name, start: start + i * 7 * 864e5, duration: Number(f.duration), maxSpots: Number(f.maxSpots), repeatWeekly: f.repeat });
    }
    nav('/admin/circles');
  }

  return (
    <>
      <PageHeader back="/admin/circles" title="Schedule a circle" sub="Set up a counsellor-led group session for an age band."><Badge tone="peach" className="!px-3 !py-1.5"><Icon name="visibility" className="text-[16px]" />Live teen preview on right</Badge></PageHeader>
      <div className="p-8 grid grid-cols-12 gap-6 items-start">
        <Card className="col-span-12 lg:col-span-7 p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5"><span className="font-label text-label-md">Topic</span>
            <div className="flex flex-wrap gap-2">{TOPICS.map((t) => <button key={t.id} type="button" onClick={() => setF({ ...f, topic: t.id })} className={cx('px-3.5 py-1.5 rounded-full font-label text-label-sm border', f.topic === t.id ? 'bg-primary border-primary' : 'bg-surface border-outline-variant')}>{t.label}</button>)}</div>
          </div>
          <Field label="Circle title"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Handling board exam pressure" maxLength={80} /></Field>
          <Field label="Short description (optional)"><Textarea rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="What will this circle talk about?" maxLength={400} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5"><span className="font-label text-label-md">Age band</span>
              <div className="grid grid-cols-2 gap-2">{Object.keys(AGE_BANDS).map((k) => <button key={k} type="button" onClick={() => setF({ ...f, ageBand: k })} className={cx('h-11 rounded-full font-label text-label-md border', f.ageBand === k ? 'bg-primary border-primary' : 'bg-surface border-outline')}>{k.replace('-', '–')}</button>)}</div>
            </div>
            <Field label="Host counsellor" hint={availText ? `1:1 slots on ${availText}` : undefined}>
              <Select value={f.hostId} onChange={(e) => setF({ ...f, hostId: e.target.value })}><option value="">Choose a counsellor…</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}{s.role === 'safeguarding' ? ' (safeguarding lead)' : ''}</option>)}</Select>
            </Field>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <Field label="Date"><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
            <Field label="Start time"><Input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
            <Field label="Duration"><Select value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })}>{[30, 45, 60].map((n) => <option key={n} value={n}>{n} min</option>)}</Select></Field>
            <Field label="Max spots"><Input type="number" min={3} max={12} value={f.maxSpots} onChange={(e) => setF({ ...f, maxSpots: e.target.value })} /></Field>
          </div>
          <div className="bg-card-peach rounded-md px-4 py-3 flex items-center justify-between gap-3">
            <div><p className="font-label text-label-lg">Repeat weekly</p><p className="font-body text-body-sm text-on-surface-variant">{f.repeat ? `Creates ${f.weeks} weekly circles every ${DAY_LABEL[DAYS[new Date(start).getDay()]]} at ${f.time}` : 'Schedule this circle once'}</p></div>
            <div className="flex items-center gap-3">{f.repeat && <Select value={f.weeks} onChange={(e) => setF({ ...f, weeks: e.target.value })} className="!min-h-[36px] !py-1 w-28 text-body-sm">{[4, 6, 8, 12].map((n) => <option key={n} value={n}>{n} weeks</option>)}</Select>}<Toggle checked={f.repeat} onChange={(v) => setF({ ...f, repeat: v })} label="Repeat weekly" /></div>
          </div>
          {err && <Alert tone="red" icon="error">{err}</Alert>}
          <div className="flex justify-end gap-2"><Button variant="secondary" to="/admin/circles">Cancel</Button><Button loading={busy} onClick={publish}>Publish circle</Button></div>
        </Card>
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">Teen card preview</h2><span className="font-label text-label-sm text-on-surface-variant">{AGE_BANDS[f.ageBand]}</span></div>
          <Card className="overflow-hidden">
            <div className="relative h-36 bg-card-peach"><img src={topicOf(f.topic).img} alt="" className="w-full h-full object-cover" /><span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-surface-container-low font-label text-label-sm">{topicOf(f.topic).label}</span>{f.repeat && <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-surface-container-low font-label text-label-sm">Weekly</span>}</div>
            <div className="p-5 flex flex-col gap-2">
              <p className="font-headline text-title-lg">{f.title || 'Your circle title'}</p>
              <p className="font-body text-body-sm text-on-surface-variant">{isNaN(start) ? '' : fmtWhen(start)} ({f.duration} min)</p>
              <div className="flex items-center justify-between pt-2"><span className="flex items-center gap-2 font-label text-label-md">{host && <StaffAvatar person={host} size="xs" />}{host?.name}<span className="font-body text-label-sm text-on-surface-variant">· 0 of {f.maxSpots} spots</span></span><span className="px-3 py-1.5 rounded-full bg-primary font-label text-label-sm">I’ll come</span></div>
            </div>
          </Card>
          <Alert tone="peach" icon="info">Only teens in the {AGE_BANDS[f.ageBand].toLowerCase()} band will see this circle. Participants appear to each other by alias only.</Alert>
        </div>
      </div>
    </>
  );
}

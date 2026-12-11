import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useCircles, useStaffList, upcoming, canJoinCircle, useNow } from '../../lib/hooks';
import { rsvp } from '../../lib/api';
import { AGE_BANDS, TOPICS, cx, fmtDay, fmtTime, isSameDay, topicOf } from '../../lib/util';
import { Badge, Button, Card, Empty, Icon, StaffAvatar } from '../../components/ui';

export function CircleCard({ c, member, staff, orgId, now }) {
  const tp = topicOf(c.topic);
  const going = c.rsvps?.includes(member.id);
  const full = (c.rsvps?.length || 0) >= c.maxSpots && !going;
  const [busy, setBusy] = useState(false);
  const host = staff.find((s) => s.id === c.hostId) || { name: c.hostName };
  return (
    <Card className="overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-lift transition-all">
      <Link to={`/app/circles/${c.id}`} className="relative block h-32 bg-card-peach">
        <img src={tp.img} alt="" className="w-full h-full object-cover opacity-90" />
        <span className={cx('absolute top-3 left-3 px-3 py-1 rounded-full font-label text-label-sm bg-surface-container-low')}>{tp.label}</span>
        {c.status === 'live' && <span className="absolute top-3 right-3 px-3 py-1 rounded-full font-label text-label-sm bg-error text-white flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-white animate-soft-pulse" />Live now</span>}
      </Link>
      <div className="p-5 flex flex-col gap-2 flex-1">
        <Link to={`/app/circles/${c.id}`} className="font-headline text-title-lg hover:text-primary">{c.title}</Link>
        <p className="font-body text-body-sm text-on-surface-variant">{fmtDay(c.start)} · {fmtTime(c.start)} ({c.duration} min)</p>
        <p className="flex items-center gap-2 font-label text-label-md"><StaffAvatar person={host} size="xs" />{c.hostName}</p>
      </div>
      <div className="px-5 py-3 border-t border-outline-variant flex items-center justify-between">
        <span className="font-label text-label-sm text-on-surface-variant">{c.rsvps?.length || 0} of {c.maxSpots} spots</span>
        {canJoinCircle(c, now) && going
          ? <Button size="sm" variant="danger" to={`/app/circles/${c.id}/join`}>Join now</Button>
          : going
            ? <button type="button" disabled={busy} onClick={async () => { setBusy(true); await rsvp(orgId, c, member, false); setBusy(false); }} className="px-3 py-1.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm hover:bg-[#d3eee2]" title="Tap to cancel">Going ✓</button>
            : <Button size="sm" disabled={full} loading={busy} onClick={async () => { setBusy(true); await rsvp(orgId, c, member, true); setBusy(false); }}>{full ? 'Full' : 'I’ll come'}</Button>}
      </div>
    </Card>
  );
}

export default function Circles() {
  const { member, orgId, t } = useSession();
  const circles = useCircles(orgId, member.ageBand);
  const staff = useStaffList(orgId);
  const now = useNow();
  const [topic, setTopic] = useState('all');
  const [day, setDay] = useState(null);
  const live = circles.filter((c) => upcoming(c, now));
  const week = useMemo(() => [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d.getTime(); }), []);
  const shown = live.filter((c) => (topic === 'all' || c.topic === topic) && (!day || isSameDay(c.start, day)));

  return (
    <div className="flex flex-col gap-6 animate-pop-in">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg">{t('Group circles')}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">Small groups with a counsellor, for your age group ({AGE_BANDS[member.ageBand]?.replace('Ages ', '')})</p>
        </div>
        <Badge tone="sage" className="!px-3.5 !py-1.5"><Icon name="shield" className="text-[16px]" />Aliases only · Never recorded</Badge>
      </div>
      <div className="grid grid-cols-12 gap-6 items-start">
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-5">
          <Card className="p-5 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg">Topics</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setTopic('all')} className={cx('px-3 py-1.5 rounded-full font-label text-label-sm', topic === 'all' ? 'bg-primary text-on-primary' : 'bg-card-peach')}>All topics</button>
              {TOPICS.map((tp) => <button key={tp.id} type="button" onClick={() => setTopic(tp.id)} className={cx('px-3 py-1.5 rounded-full font-label text-label-sm', topic === tp.id ? 'bg-primary text-on-primary' : 'bg-card-peach')}>{tp.label}</button>)}
            </div>
          </Card>
          <Card className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">This week</h2>{day && <button type="button" onClick={() => setDay(null)} className="font-label text-label-sm underline">Show all</button>}</div>
            <div className="grid grid-cols-7 gap-1">
              {week.map((d) => {
                const has = live.some((c) => isSameDay(c.start, d));
                const sel = day === d;
                return (
                  <button key={d} type="button" onClick={() => setDay(sel ? null : d)} aria-pressed={sel}
                    className={cx('rounded-full py-2 flex flex-col items-center gap-0.5 transition-colors', sel ? 'bg-primary text-on-primary' : 'hover:bg-surface-container')}>
                    <span className="font-label text-[11px]">{new Date(d).toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
                    <span className="font-label text-label-md">{new Date(d).getDate()}</span>
                    <span className={cx('w-1.5 h-1.5 rounded-full', has ? (sel ? 'bg-white' : 'bg-secondary') : 'bg-transparent')} />
                  </button>
                );
              })}
            </div>
            <p className="font-body text-label-sm text-on-surface-variant">Dots show days with circles for your age group.</p>
          </Card>
        </div>
        <div className="col-span-12 lg:col-span-9">
          {shown.length === 0
            ? <Card><Empty icon="groups" title="No circles match yet">Try another topic or day. New circles are added every week by your NGO.</Empty></Card>
            : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{shown.map((c) => <CircleCard key={c.id} c={c} member={member} staff={staff} orgId={orgId} now={now} />)}</div>}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useStaffList, useWatch, canJoinCircle, useNow } from '../../lib/hooks';
import { rsvp, watchCircle } from '../../lib/api';
import { AGE_BANDS, downloadIcs, fmtWhen, topicOf } from '../../lib/util';
import { Button, Card, EmojiAvatar, Icon, Spinner, StaffAvatar } from '../../components/ui';

export default function CircleDetail() {
  const { id } = useParams();
  const { member, orgId } = useSession();
  const c = useWatch((cb) => watchCircle(orgId, id, cb), [orgId, id], undefined);
  const staff = useStaffList(orgId);
  const now = useNow();
  const [busy, setBusy] = useState(false);
  if (c === undefined) return <div className="flex justify-center py-24 text-primary"><Spinner /></div>;
  if (!c || c.ageBand !== member.ageBand) return <Card className="p-10 text-center"><p className="font-headline text-title-lg">This circle isn’t available.</p><Button to="/app/circles" className="mt-4">Back to circles</Button></Card>;
  const tp = topicOf(c.topic);
  const going = c.rsvps?.includes(member.id);
  const host = staff.find((s) => s.id === c.hostId) || { name: c.hostName };
  const others = Object.entries(c.rsvpInfo || {}).filter(([uid]) => uid !== member.id && c.rsvps?.includes(uid)).map(([, v]) => v);
  const ended = c.status === 'ended' || c.start + c.duration * 60000 < now;
  const full = (c.rsvps?.length || 0) >= c.maxSpots && !going;

  return (
    <div className="flex flex-col gap-6 animate-pop-in">
      <Link to="/app/circles" className="self-start inline-flex items-center gap-1 font-label text-label-md hover:text-primary"><Icon name="arrow_back" className="text-[18px]" />Back to all circles</Link>
      <section className="rounded-lg overflow-hidden grid md:grid-cols-2 bg-gradient-to-br from-secondary-container to-card-peach shadow-soft">
        <div className="p-8 flex flex-col justify-center gap-3">
          <span className="self-start px-3 py-1 rounded-full bg-surface-container-low font-label text-label-sm">{tp.label}</span>
          <h1 className="font-headline text-headline-lg">{c.title}</h1>
          <p className="font-body text-body-md text-on-surface-variant">For {AGE_BANDS[c.ageBand].toLowerCase()} · {c.rsvps?.length || 0} of {c.maxSpots} spots filled · Aliases only</p>
        </div>
        <img src={tp.img} alt="" className="w-full h-56 md:h-64 object-cover" />
      </section>
      <div className="grid grid-cols-12 gap-6 items-start">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          <Card className="p-6"><h2 className="font-headline text-headline-md mb-2">About this circle</h2><p className="font-body text-body-md text-on-surface-variant">{c.description || 'A small, counsellor-led circle for teens your age.'}</p></Card>
          <Card className="p-6 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md">What to expect</h2>
            {['Warm 5-minute check-in where you can type, or just listen.', 'Real stories and simple ideas you can try this week.', 'Never recorded. You can raise your hand privately to the counsellor anytime.'].map((s) => (
              <p key={s} className="flex items-start gap-3 font-body text-body-md"><span className="w-6 h-6 rounded-full bg-tertiary-container flex items-center justify-center shrink-0 mt-0.5"><Icon name="check" className="text-[16px] text-on-tertiary-container" /></span>{s}</p>
            ))}
          </Card>
          <section className="bg-card-peach rounded-lg p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">Who’s coming</h2><span className="font-label text-label-sm">{c.rsvps?.length || 0} teens + 1 counsellor</span></div>
            <div className="flex -space-x-2">{others.slice(0, 8).map((o, i) => <EmojiAvatar key={i} emoji={o.avatar} size="sm" className="ring-2 ring-card-peach" />)}{going && <EmojiAvatar emoji={member.avatar} size="sm" className="ring-2 ring-primary" />}</div>
            <p className="font-body text-body-sm text-on-surface-variant">{others.length ? `${others.map((o) => o.alias).join(', ')} — everyone uses their alias here.` : 'Be one of the first to join! Everyone uses their alias here.'}</p>
          </section>
        </div>
        <Card className="col-span-12 lg:col-span-4 p-6 flex flex-col gap-4 lg:sticky lg:top-24">
          <p className="flex items-center gap-3 font-label text-label-lg"><span className="w-10 h-10 rounded-full bg-card-peach flex items-center justify-center"><Icon name="calendar_month" /></span><span>{fmtWhen(c.start)}<br /><span className="font-body font-normal text-body-sm text-on-surface-variant">{c.duration} minutes</span></span></p>
          <div className="bg-card-peach rounded-md p-4 flex items-center gap-3">
            <StaffAvatar person={host} size="md" />
            <div><p className="font-label text-label-sm text-on-surface-variant">Hosted by</p><p className="font-headline text-title-lg">{c.hostName}</p><p className="font-body text-label-sm text-on-surface-variant">Verified NGO counsellor</p></div>
          </div>
          {ended ? <p className="font-label text-label-md text-on-surface-variant text-center">This circle has ended.</p> : (
            <>
              {going && canJoinCircle(c, now) && <Button size="lg" variant="danger" icon="login" to={`/app/circles/${c.id}/join`}>Join now</Button>}
              {going
                ? <Button size="lg" variant="sage" loading={busy} onClick={async () => { setBusy(true); await rsvp(orgId, c, member, false); setBusy(false); }}>Going ✓ · tap to cancel</Button>
                : <Button size="lg" disabled={full} loading={busy} onClick={async () => { setBusy(true); await rsvp(orgId, c, member, true); setBusy(false); }}>{full ? 'This circle is full' : 'I’ll come'}</Button>}
              <Button variant="secondary" icon="notifications" onClick={() => downloadIcs({ title: `TruCare circle: ${c.title}`, start: c.start, duration: c.duration, description: 'Open TruCare and go to Circles to join. Joining opens 10 minutes before.' })}>Add reminder</Button>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

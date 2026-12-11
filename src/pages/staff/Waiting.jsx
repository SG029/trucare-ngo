import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useCircles, useNow } from '../../lib/hooks';
import { claimRequest } from '../../lib/api';
import { AGE_BANDS, cx, fmtTime, isSameDay, minsSince } from '../../lib/util';
import { Badge, Button, Card, EmojiAvatar, Empty, Icon } from '../../components/ui';
import { PageHeader, SearchBox } from '../../components/chrome';
import { useStaffCounts } from './StaffShell';

export default function Waiting() {
  const { member, orgId } = useSession();
  const nav = useNavigate();
  const { waiting, myHands } = useStaffCounts();
  const circles = useCircles(orgId);
  const now = useNow(15000);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(null);
  const list = waiting.filter((r) => r.alias.toLowerCase().includes(q.toLowerCase()));
  const today = circles.filter((c) => isSameDay(c.start, now) && !c.hidden && c.status !== 'ended');
  const newHands = myHands.filter((h) => h.status === 'new');

  async function claim(r) {
    setBusy(r.id);
    await claimRequest(orgId, r, member);
    nav(`/staff/kids/${r.kidUid}`);
  }

  return (
    <>
      <PageHeader title={<>Kids waiting to talk <Badge tone="peach">{waiting.length} waiting</Badge></>}><SearchBox value={q} onChange={setQ} /></PageHeader>
      <div className="p-8 grid grid-cols-12 gap-6 items-start">
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-4">
          {list.length === 0 && <Card><Empty icon="self_improvement" title="No one is waiting right now">New requests appear here instantly. Keep your status on “Online” so teens know someone is around.</Empty></Card>}
          {list.map((r) => {
            const m = minsSince(r.createdAt);
            const tone = m >= 15 ? 'bg-primary text-on-primary' : m >= 5 ? 'bg-secondary-container' : 'bg-tertiary-container';
            return (
              <Card key={r.id} className="px-5 py-4 flex items-center gap-4 animate-pop-in">
                <EmojiAvatar emoji={r.avatar} size="lg" ring={m >= 15} />
                <div className="flex-1 min-w-0">
                  <p className="flex items-center gap-2 font-headline text-title-lg">{r.alias}<Badge tone="peach">{AGE_BANDS[r.ageBand]}</Badge>{r.offline && <Badge tone="marigold">After hours</Badge>}</p>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">{r.reason}{r.note ? ` · “${r.note.slice(0, 60)}${r.note.length > 60 ? '…' : ''}”` : ''}</p>
                </div>
                <span className={cx('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-md', tone)}><Icon name="schedule" className="text-[18px]" />{m}m waiting</span>
                <Button onClick={() => claim(r)} loading={busy === r.id}>Claim</Button>
              </Card>
            );
          })}
        </div>
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-5">
          <section className="bg-card-peach rounded-lg p-6 flex items-center justify-between">
            <div><p className="font-label text-label-sm">New raised hands</p><p className="font-headline text-headline-lg">{newHands.length}</p><p className="font-body text-body-sm text-on-surface-variant">From your group circles</p></div>
            <Button size="sm" variant="white" to="/staff/hands">Review</Button>
          </section>
          <Card className="p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">Today’s circles</h2><Link to="/staff/circles" className="font-label text-label-sm underline">See all</Link></div>
            {today.length === 0 && <p className="font-body text-body-sm text-on-surface-variant">No circles today.</p>}
            {today.map((c) => (
              <Link key={c.id} to={c.hostId === member.id ? `/staff/circles/${c.id}/host` : '/staff/circles'} className="bg-card-peach rounded-md px-4 py-3 flex items-start justify-between gap-2 hover:brightness-[0.98]">
                <span><span className="block font-label text-label-md">{c.title}</span><span className="font-body text-body-sm text-on-surface-variant">{AGE_BANDS[c.ageBand]} · {c.rsvps?.length || 0}/{c.maxSpots} RSVPs</span></span>
                <Badge tone={c.status === 'live' ? 'red' : 'sage'}>{c.status === 'live' ? 'Live' : fmtTime(c.start)}</Badge>
              </Link>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}

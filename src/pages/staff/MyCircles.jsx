import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useCircles, useWatch, useNow } from '../../lib/hooks';
import { updateCircle, watchHands } from '../../lib/api';
import { AGE_BANDS, fmtWhen, topicOf } from '../../lib/util';
import { Badge, Button, Card, Empty } from '../../components/ui';
import { PageHeader, SearchBox } from '../../components/chrome';

export default function MyCircles() {
  const { member, orgId } = useSession();
  const nav = useNavigate();
  const all = useCircles(orgId);
  const hands = useWatch((cb) => watchHands(orgId, cb), [orgId], []);
  const now = useNow();
  const [q, setQ] = useState('');
  const mine = all.filter((c) => c.hostId === member.id && !c.hidden && (c.title + topicOf(c.topic).label).toLowerCase().includes(q.toLowerCase()));
  const upcoming = mine.filter((c) => c.status !== 'ended' && c.status !== 'cancelled' && c.start + c.duration * 60000 > now);
  const past = mine.filter((c) => !upcoming.includes(c)).sort((a, b) => b.start - a.start).slice(0, 6);
  const others = all.filter((c) => c.hostId !== member.id && !c.hidden && c.status !== 'ended' && c.status !== 'cancelled' && c.start + c.duration * 60000 > now
    && (c.title + topicOf(c.topic).label + c.hostName).toLowerCase().includes(q.toLowerCase()));
  const startSoon = (c) => c.status === 'live' || c.start - now < 15 * 60000;

  return (
    <>
      <PageHeader title="Circles" sub="Circles you host are at the top. Your NGO admin schedules new circles and picks the host."><SearchBox value={q} onChange={setQ} placeholder="Search circles…" /></PageHeader>
      <div className="p-8 flex flex-col gap-8">
        <Card className="overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between"><h2 className="font-headline text-title-lg">Circles you host</h2><span className="font-label text-label-sm text-on-surface-variant">{upcoming.length} scheduled</span></div>
          {upcoming.length === 0 ? <Empty icon="groups" title="No upcoming circles">Ask your NGO admin to schedule one with you as host.</Empty> : (
            <table className="w-full">
              <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Topic</th><th className="px-4">Age band</th><th className="px-4">Date &amp; time</th><th className="px-4">RSVPs</th><th className="px-4">Status</th><th className="px-6 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {upcoming.map((c) => (
                  <tr key={c.id} className="font-body text-body-sm">
                    <td className="px-6 py-4 font-label text-label-lg">{topicOf(c.topic).label} · {c.title}</td>
                    <td className="px-4">{AGE_BANDS[c.ageBand].replace('Ages ', '')}</td>
                    <td className="px-4">{fmtWhen(c.start)}</td>
                    <td className="px-4 font-label">{c.rsvps?.length || 0}/{c.maxSpots}</td>
                    <td className="px-4">{c.status === 'live' ? <Badge tone="red">Live</Badge> : startSoon(c) ? <Badge tone="marigold">Starting soon</Badge> : <Badge tone="sage">Open</Badge>}</td>
                    <td className="px-6 text-right">
                      {c.status === 'live' ? <Button size="sm" onClick={() => nav(`/staff/circles/${c.id}/host`)}>Open room</Button>
                        : startSoon(c) ? <Button size="sm" onClick={async () => { await updateCircle(orgId, c.id, { status: 'live', startedAt: Date.now() }); nav(`/staff/circles/${c.id}/host`); }}>Start circle</Button>
                          : <span className="font-label text-label-sm text-on-surface-variant">Scheduled</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card className="overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between"><h2 className="font-headline text-title-lg">Other circles in your NGO</h2><span className="font-label text-label-sm text-on-surface-variant">{others.length} upcoming</span></div>
          {others.length === 0 ? <p className="px-6 pb-6 font-body text-body-sm text-on-surface-variant">No other upcoming circles.</p> : (
            <table className="w-full">
              <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Topic</th><th className="px-4">Age band</th><th className="px-4">Date &amp; time</th><th className="px-4">Host</th><th className="px-4">RSVPs</th><th className="px-6 text-right">Status</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {others.map((c) => (
                  <tr key={c.id} className="font-body text-body-sm">
                    <td className="px-6 py-4 font-label text-label-lg">{topicOf(c.topic).label} · {c.title}</td>
                    <td className="px-4">{AGE_BANDS[c.ageBand].replace('Ages ', '')}</td>
                    <td className="px-4">{fmtWhen(c.start)}</td>
                    <td className="px-4">{c.hostName}</td>
                    <td className="px-4 font-label">{c.rsvps?.length || 0}/{c.maxSpots}</td>
                    <td className="px-6 text-right">{c.status === 'live' ? <Badge tone="red">Live</Badge> : <Badge tone="sage">Scheduled</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <div>
          <h2 className="font-headline text-title-lg mb-4">Past circles &amp; raised-hand follow-ups</h2>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {past.length === 0 && <p className="font-body text-body-sm text-on-surface-variant">Nothing here yet.</p>}
            {past.map((c) => {
              const h = hands.filter((x) => x.circleId === c.id && x.status !== 'done').length;
              return (
                <Card key={c.id} className="p-5 flex items-center justify-between gap-3">
                  <div><p className="font-headline text-title-lg">{c.title}</p><p className="font-body text-body-sm text-on-surface-variant">{fmtWhen(c.start)} · {c.attended || c.rsvps?.length || 0} teens</p></div>
                  {h ? <Button size="sm" variant="soft" to="/staff/hands">{h} raised · Follow up</Button> : <Badge tone="sage">0 raised hands</Badge>}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

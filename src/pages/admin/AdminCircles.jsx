import { useSession } from '../../lib/session';
import { useCircles, useNow } from '../../lib/hooks';
import { updateCircle } from '../../lib/api';
import { AGE_BANDS, fmtWhen, topicOf } from '../../lib/util';
import { Badge, Button, Card, Empty } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

export default function AdminCircles() {
  const { orgId } = useSession();
  const all = useCircles(orgId);
  const now = useNow();
  const rows = all.filter((c) => !c.hidden);
  const upcoming = rows.filter((c) => c.status !== 'ended' && c.status !== 'cancelled' && c.start + c.duration * 60000 > now);
  const past = rows.filter((c) => !upcoming.includes(c)).sort((a, b) => b.start - a.start).slice(0, 10);
  const Table = ({ list, actions }) => (
    <table className="w-full">
      <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Circle</th><th className="px-3">Age band</th><th className="px-3">Host</th><th className="px-3">When</th><th className="px-3">RSVPs</th><th className="px-6 text-right">Status</th></tr></thead>
      <tbody className="divide-y divide-outline-variant">
        {list.map((c) => (
          <tr key={c.id} className="font-body text-body-sm">
            <td className="px-6 py-3.5"><span className="block font-label text-label-lg">{c.title}</span><span className="text-label-sm text-on-surface-variant">{topicOf(c.topic).label}{c.repeatWeekly ? ' · Weekly' : ''}</span></td>
            <td className="px-3">{AGE_BANDS[c.ageBand]?.replace('Ages ', '')}</td>
            <td className="px-3">{c.hostName}</td>
            <td className="px-3">{fmtWhen(c.start)}</td>
            <td className="px-3 font-label">{c.rsvps?.length || 0}/{c.maxSpots}</td>
            <td className="px-6 text-right">{actions ? <span className="inline-flex items-center gap-2">{c.status === 'live' ? <Badge tone="red">Live</Badge> : <Badge tone="sage">Scheduled</Badge>}{c.status !== 'live' && <Button size="sm" variant="ghost" onClick={() => window.confirm('Cancel this circle? Teens who RSVP’d will no longer see it.') && updateCircle(orgId, c.id, { status: 'cancelled' })}>Cancel</Button>}</span> : <Badge tone="grey" className="capitalize">{c.status === 'cancelled' ? 'Cancelled' : 'Ended'}</Badge>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <>
      <PageHeader title="Circles" sub="Counsellor-led group circles for each age band"><Button icon="add" to="/admin/circles/new">Schedule a circle</Button></PageHeader>
      <div className="p-8 flex flex-col gap-6">
        <Card className="overflow-hidden"><h2 className="font-headline text-title-lg px-6 py-4">Upcoming</h2>{upcoming.length ? <Table list={upcoming} actions /> : <Empty icon="groups" title="No circles scheduled">Schedule one to give teens a place to meet.</Empty>}</Card>
        {past.length > 0 && <Card className="overflow-hidden"><h2 className="font-headline text-title-lg px-6 py-4">Recent</h2><Table list={past} /></Card>}
      </div>
    </>
  );
}

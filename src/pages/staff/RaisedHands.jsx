import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { assignKid, updateHand, watchHands } from '../../lib/api';
import { cx, fmtWhen, topicOf } from '../../lib/util';
import { Badge, Button, Card, EmojiAvatar, Empty } from '../../components/ui';
import { PageHeader, SearchBox } from '../../components/chrome';

const TONE = { new: 'peach', messaged: 'marigold', done: 'sage' };

export default function RaisedHands() {
  const { member, orgId } = useSession();
  const nav = useNavigate();
  const all = useWatch((cb) => watchHands(orgId, cb), [orgId], []);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const mine = all.filter((h) => h.hostId === member.id || member.role === 'safeguarding');
  const rows = mine.filter((h) => (tab === 'all' || h.status === tab) && h.alias.toLowerCase().includes(q.toLowerCase()));
  const count = (s) => mine.filter((h) => h.status === s).length;

  async function open(h) {
    await assignKid(orgId, { id: h.kidUid, alias: h.alias, avatar: h.avatar, ageBand: h.ageBand || null }, member);
    if (h.status === 'new') await updateHand(orgId, h.id, { status: 'messaged' });
    nav(`/staff/kids/${h.kidUid}`);
  }

  return (
    <>
      <PageHeader title="Raised hands inbox" sub="Private requests from your group circles"><SearchBox value={q} onChange={setQ} /></PageHeader>
      <div className="p-8 flex flex-col gap-5">
        <div className="flex gap-2">
          {[['all', `All (${mine.length})`], ['new', `New (${count('new')})`], ['messaged', `Messaged (${count('messaged')})`], ['done', `Done (${count('done')})`]].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k} className={cx('px-4 py-2 rounded-full font-label text-label-md border', tab === k ? 'bg-primary border-primary text-on-primary' : 'bg-surface-container-low border-outline-variant')}>{l}</button>
          ))}
        </div>
        <Card className="overflow-hidden">
          {rows.length === 0 ? <Empty icon="back_hand" title="No raised hands here" /> : (
            <table className="w-full">
              <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Teen alias</th><th className="px-4">Circle topic</th><th className="px-4">Date</th><th className="px-4">Status</th><th className="px-6 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {rows.map((h) => (
                  <tr key={h.id} className="font-body text-body-sm">
                    <td className="px-6 py-3.5"><span className="flex items-center gap-3 font-label text-label-lg"><EmojiAvatar emoji={h.avatar} size="sm" />{h.alias}</span></td>
                    <td className="px-4">{topicOf(h.topic).label} · {h.circleTitle}</td>
                    <td className="px-4">{fmtWhen(h.createdAt)}</td>
                    <td className="px-4"><Badge tone={TONE[h.status]} className="capitalize">{h.status}</Badge></td>
                    <td className="px-6 text-right">
                      <span className="inline-flex gap-2">
                        {h.status !== 'done' && <Button size="sm" variant="ghost" onClick={() => updateHand(orgId, h.id, { status: 'done' })}>Mark done</Button>}
                        <Button size="sm" variant={h.status === 'new' ? 'primary' : 'secondary'} onClick={() => open(h)}>Open chat</Button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </>
  );
}

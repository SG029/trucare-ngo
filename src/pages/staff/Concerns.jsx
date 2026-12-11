import { Link } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { watchConcerns } from '../../lib/api';
import { fmtWhen } from '../../lib/util';
import { Badge, EmojiAvatar } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

export const URGENCY_TONE = { Urgent: 'red', Today: 'coral', 'This week': 'marigold' };

export default function Concerns() {
  const { orgId } = useSession();
  const all = useWatch((cb) => watchConcerns(orgId, cb), [orgId], []);
  const cols = [['new', 'New'], ['in_progress', 'In progress'], ['closed', 'Closed']];
  return (
    <>
      <PageHeader title="Safeguarding concerns" sub="Confidential review queue · Aliases only"><Badge tone="peach" className="!px-3 !py-1.5">Visible only to safeguarding leads</Badge></PageHeader>
      <div className="p-8 grid md:grid-cols-3 gap-5 items-start">
        {cols.map(([k, l]) => {
          const items = all.filter((c) => c.status === k);
          return (
            <section key={k} className="bg-surface-container rounded-lg p-4 flex flex-col gap-3 min-h-[200px]">
              <div className="flex items-center justify-between px-1"><h2 className="font-headline text-title-lg">{l}</h2><Badge tone={k === 'new' ? 'red' : 'peach'}>{items.length}</Badge></div>
              {items.length === 0 && <p className="font-body text-body-sm text-on-surface-variant px-1">Nothing here.</p>}
              {items.map((c) => (
                <Link key={c.id} to={`/staff/concerns/${c.id}`} className="bg-surface-container-low rounded-md p-4 flex flex-col gap-2 shadow-soft hover:-translate-y-0.5 transition-transform">
                  <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 font-headline text-title-lg"><EmojiAvatar emoji={c.avatar} size="xs" />{c.alias}</span>{k === 'closed' ? <Badge tone="sage">Resolved</Badge> : <Badge tone={URGENCY_TONE[c.urgency]}>{c.urgency}</Badge>}</div>
                  <p className="font-label text-label-md">{c.category}</p>
                  <p className="flex justify-between pt-2 border-t border-outline-variant font-body text-label-sm text-on-surface-variant"><span>By {c.raisedByName}</span><span>{fmtWhen(c.createdAt)}</span></p>
                </Link>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

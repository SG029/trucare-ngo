import { useState } from 'react';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { updateMember, watchMembers } from '../../lib/api';
import { ago, cx } from '../../lib/util';
import { Badge, Button, Card, Empty, Icon, StaffAvatar } from '../../components/ui';
import { PageHeader, SearchBox } from '../../components/chrome';

const STATUS = { pending: ['marigold', 'Pending'], active: ['sage', 'Active'], inactive: ['grey', 'Inactive'], rejected: ['redsoft', 'Rejected'] };

export default function Counsellors() {
  const { orgId } = useSession();
  const staff = useWatch((cb) => watchMembers(orgId, cb, ['counsellor', 'safeguarding']), [orgId], []);
  const kids = useWatch((cb) => watchMembers(orgId, cb, 'kid'), [orgId], []);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [selId, setSelId] = useState(null);
  const rows = staff.filter((s) => (tab === 'all' || s.status === tab) && `${s.name} ${(s.languages || []).join(' ')}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0));
  const sel = staff.find((s) => s.id === selId);
  const count = (st) => staff.filter((s) => s.status === st).length;
  const set = (patch) => updateMember(orgId, sel.id, patch);

  return (
    <>
      <PageHeader title="Counsellors">
        <SearchBox value={q} onChange={setQ} placeholder="Search name or language" />
        <div className="flex gap-1.5">{[['all', `All (${staff.length})`], ['pending', `Pending (${count('pending')})`], ['active', `Active (${count('active')})`], ['inactive', `Inactive (${count('inactive')})`]].map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={cx('px-3 py-1.5 rounded-full font-label text-label-sm border', tab === k ? 'bg-primary border-primary' : 'bg-surface-container-low border-outline-variant')}>{l}</button>)}</div>
      </PageHeader>
      <div className="p-8 flex gap-6 items-start">
        <Card className="flex-1 overflow-hidden">
          {rows.length === 0 ? <Empty icon="badge" title="No counsellors here">Counsellors sign up at <strong>/staff/signup</strong> and appear here for approval.</Empty> : (
            <table className="w-full">
              <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-5 py-3">Counsellor</th><th className="px-3">Languages</th><th className="px-3">Status</th><th className="px-3">Assigned kids</th><th className="px-5">Role</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {rows.map((s) => (
                  <tr key={s.id} onClick={() => setSelId(s.id)} className={cx('font-body text-body-sm cursor-pointer transition-colors', selId === s.id ? 'bg-card-peach/60' : 'hover:bg-surface-container')}>
                    <td className="px-5 py-3"><span className="flex items-center gap-3"><StaffAvatar person={s} size="sm" /><span><span className="block font-label text-label-lg">{s.name}</span><span className="text-label-sm text-on-surface-variant">{s.centre || '—'}</span></span></span></td>
                    <td className="px-3">{(s.languages || []).join(', ')}</td>
                    <td className="px-3"><Badge tone={STATUS[s.status]?.[0]}>{STATUS[s.status]?.[1]}</Badge></td>
                    <td className="px-3 font-label">{kids.filter((k) => k.counsellorId === s.id).length}</td>
                    <td className="px-5">{s.role === 'safeguarding' ? <Badge tone="peach">Safeguarding lead</Badge> : 'Counsellor'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        {sel && (
          <Card as="aside" className="w-[340px] shrink-0 p-6 flex flex-col gap-4 sticky top-24 animate-pop-in">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3"><StaffAvatar person={sel} size="md" /><div><p className="font-headline text-title-lg">{sel.name}</p><p className="font-body text-label-sm text-on-surface-variant">{sel.centre || 'NGO'} · {ago(sel.createdAt)}</p></div></div>
              <button type="button" onClick={() => setSelId(null)} className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Close"><Icon name="close" className="text-[18px]" /></button>
            </div>
            <div className="flex flex-wrap gap-2"><Badge tone={STATUS[sel.status]?.[0]}>{sel.status === 'pending' ? 'Pending approval' : STATUS[sel.status]?.[1]}</Badge><Badge tone="peach">Role: {sel.role === 'safeguarding' ? 'Safeguarding lead' : 'Counsellor'}</Badge></div>
            <div className="bg-card-peach rounded-md p-4 flex flex-col gap-3">
              <p className="flex items-center justify-between font-label text-label-md">Credential<Badge tone="sage">{sel.credential?.fileName ? 'File attached' : 'No file'}</Badge></p>
              <div className="bg-surface-container-low rounded-md p-3 flex items-start gap-3">
                <span className="w-9 h-9 rounded-md bg-card-peach flex items-center justify-center"><Icon name="school" className="text-[20px]" /></span>
                <div className="font-body text-body-sm"><p className="font-label text-label-md">{sel.credential?.title || '—'}</p><p className="text-on-surface-variant">{sel.credential?.institution}</p>{sel.credential?.regNo && <p className="font-mono text-label-sm mt-1">{sel.credential.regNo}</p>}{sel.credential?.fileName && <p className="text-label-sm text-on-surface-variant mt-1">📎 {sel.credential.fileName}</p>}</div>
              </div>
              <p className="flex justify-between font-body text-body-sm"><span className="text-on-surface-variant">Languages</span><span>{(sel.languages || []).join(', ')}</span></p>
            </div>
            <p className="font-body text-label-sm text-on-surface-variant">Check the original credential document and POCSO / safeguarding training before approving.</p>
            {sel.status !== 'active' ? (
              <div className="grid grid-cols-2 gap-2"><Button onClick={() => set({ status: 'active', approvedAt: Date.now() })}>Approve</Button><Button variant="danger" onClick={() => set({ status: 'rejected' })}>Reject</Button></div>
            ) : <Button variant="secondary" onClick={() => set({ status: 'inactive', online: false })}>Deactivate</Button>}
            {sel.status === 'active' && (
              sel.role === 'safeguarding'
                ? <Button variant="soft" icon="shield_person" onClick={() => set({ role: 'counsellor' })}>Remove safeguarding lead role</Button>
                : <Button variant="soft" icon="shield_person" onClick={() => set({ role: 'safeguarding' })}>Make safeguarding lead</Button>
            )}
          </Card>
        )}
      </div>
    </>
  );
}

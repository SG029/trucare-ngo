import { useState } from 'react';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { updateMember, watchConsents, watchDataRequests } from '../../lib/api';
import { guardian } from '../../lib/guardian';
import { db } from '../../lib/backend';
import { P } from '../../lib/api';
import { cx, downloadFile, fmtWhen, maskPhone } from '../../lib/util';
import { Badge, Button, Card, Empty, Icon, useToast } from '../../components/ui';
import { PageHeader, SearchBox } from '../../components/chrome';

const C_TONE = { approved: ['sage', 'Verified'], pending: ['marigold', 'Pending'], declined: ['redsoft', 'Declined'], withdrawn: ['red', 'Withdrawn'] };

function countdown(ms) {
  const h = Math.round((ms - Date.now()) / 36e5);
  return h <= 0 ? 'Overdue' : h < 24 ? `${h}h left` : `${Math.round(h / 24)}d left`;
}

export default function Consents() {
  const { orgId } = useSession();
  const consents = useWatch((cb) => watchConsents(orgId, cb), [orgId], []);
  const reqs = useWatch((cb) => watchDataRequests(orgId, cb), [orgId], []);
  const [tab, setTab] = useState('consents');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(null);
  const [toast, showToast] = useToast();
  const rows = consents.filter((c) => c.alias?.toLowerCase().includes(q.toLowerCase()));

  const exportLog = () => downloadFile('trucare-consent-log.csv', ['Kid alias,Guardian phone (masked),Relation,Method,Date,Status', ...consents.map((c) => [c.alias, maskPhone(c.guardianPhone), c.relation, c.method, new Date(c.updatedAt).toISOString(), c.status].join(','))].join('\n'), 'text/csv');

  async function processDelete(r) {
    if (!window.confirm(`Permanently delete ${r.alias}'s account and records? This cannot be undone.`)) return;
    setBusy(r.id);
    try { await guardian.adminDeleteKid(orgId, r.kidUid, r.id); showToast('Account deleted'); } catch (e) { showToast(e.message); }
    setBusy(null);
  }
  async function withdraw(c) {
    if (!window.confirm(`Mark consent for ${c.alias} as withdrawn? They will lose access until a guardian approves again.`)) return;
    await updateMember(orgId, c.kidUid, { consentStatus: 'declined' });
    await db.update(`${P.consents(orgId)}/${c.kidUid}`, { status: 'withdrawn', updatedAt: Date.now() });
  }

  return (
    <>
      <PageHeader title="Consents & data" sub="Guardian OTP records and teen data export or deletion requests."><Badge tone="sage" className="!px-3.5 !py-1.5"><Icon name="lock" className="text-[16px]" />Phone numbers masked</Badge></PageHeader>
      <div className="p-8 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-full bg-surface-container-low border border-outline-variant">
            {[['consents', `Consents (${consents.length})`], ['requests', `Data requests (${reqs.length})`]].map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={cx('px-4 py-1.5 rounded-full font-label text-label-md', tab === k ? 'bg-primary' : '')}>{l}</button>)}
          </div>
          {tab === 'consents' && <div className="flex gap-2"><SearchBox value={q} onChange={setQ} placeholder="Search kid alias" /><Button variant="secondary" icon="download" onClick={exportLog}>Export log</Button></div>}
        </div>
        <Card className="overflow-hidden">
          {tab === 'consents' ? (
            rows.length === 0 ? <Empty icon="verified_user" title="No consent records yet" /> : (
              <table className="w-full">
                <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Kid alias</th><th className="px-3">Guardian phone</th><th className="px-3">Method</th><th className="px-3">Date &amp; time</th><th className="px-3">Status</th><th className="px-6" /></tr></thead>
                <tbody className="divide-y divide-outline-variant">
                  {rows.map((c) => (
                    <tr key={c.id} className="font-body text-body-sm">
                      <td className="px-6 py-3.5 font-label text-label-lg">{c.alias}</td>
                      <td className="px-3 font-mono">{maskPhone(c.guardianPhone)}</td>
                      <td className="px-3"><Badge tone="peach">{c.method}</Badge></td>
                      <td className="px-3">{fmtWhen(c.updatedAt)}</td>
                      <td className="px-3"><Badge tone={C_TONE[c.status]?.[0]}>{C_TONE[c.status]?.[1]}</Badge></td>
                      <td className="px-6 text-right">{c.status === 'approved' && <Button size="sm" variant="ghost" onClick={() => withdraw(c)}>Mark withdrawn</Button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : (
            reqs.length === 0 ? <Empty icon="folder_managed" title="No data requests" /> : (
              <table className="w-full">
                <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Kid alias</th><th className="px-3">Request</th><th className="px-3">Submitted</th><th className="px-3">Status</th><th className="px-3">Deadline</th><th className="px-6 text-right">Action</th></tr></thead>
                <tbody className="divide-y divide-outline-variant">
                  {reqs.map((r) => (
                    <tr key={r.id} className="font-body text-body-sm">
                      <td className="px-6 py-3.5 font-label text-label-lg">{r.alias}</td>
                      <td className="px-3"><Badge tone={r.type === 'delete' ? 'redsoft' : 'peach'}>{r.type === 'delete' ? 'Delete account' : 'Export data'}</Badge></td>
                      <td className="px-3">{fmtWhen(r.createdAt)}</td>
                      <td className="px-3"><Badge tone={r.status === 'done' ? 'sage' : 'marigold'}>{r.status === 'done' ? 'Completed' : 'Submitted'}</Badge></td>
                      <td className="px-3">{r.status === 'done' ? '—' : <span className={cx('font-label', countdown(r.dueAt) === 'Overdue' && 'text-error')}>{countdown(r.dueAt)}</span>}</td>
                      <td className="px-6 text-right">{r.type === 'delete' && r.status !== 'done' ? <Button size="sm" variant="danger" loading={busy === r.id} onClick={() => processDelete(r)}>Delete now</Button> : <span className="font-label text-label-sm text-on-surface-variant">{r.type === 'export' ? 'Sent to guardian' : 'Done'}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </Card>
      </div>
      {toast}
    </>
  );
}

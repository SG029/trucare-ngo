import { useState } from 'react';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { watchAudit } from '../../lib/api';
import { downloadFile, fmtWhen } from '../../lib/util';
import { Badge, Button, Card, Empty, Input, Select } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

export default function AuditLog() {
  const { orgId } = useSession();
  const all = useWatch((cb) => watchAudit(orgId, cb), [orgId], []);
  const [who, setWho] = useState('');
  const [alias, setAlias] = useState('');
  const [days, setDays] = useState(7);
  const people = [...new Set(all.map((a) => a.actorName))];
  const rows = all.filter((a) => (!who || a.actorName === who) && a.alias?.toLowerCase().includes(alias.toLowerCase()) && a.at > Date.now() - days * 864e5);
  const role = (r) => (r === 'safeguarding' ? 'Safeguarding Lead' : 'Counsellor');
  const csv = () => downloadFile('trucare-audit-log.csv', ['Viewed by,Role,Teen alias,When,From screen', ...rows.map((a) => [a.actorName, role(a.actorRole), a.alias, new Date(a.at).toISOString(), a.screen].map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(','))].join('\n'), 'text/csv');
  return (
    <>
      <PageHeader title="Audit log" sub="Every record view is logged for teen safety"><Button icon="download" onClick={csv}>Export CSV</Button></PageHeader>
      <div className="p-8 flex flex-col gap-5">
        <Card className="p-4 flex flex-wrap gap-3">
          <Select value={who} onChange={(e) => setWho(e.target.value)} className="!min-h-[40px] !py-1.5 w-48 text-body-sm"><option value="">All staff</option>{people.map((p) => <option key={p}>{p}</option>)}</Select>
          <Input value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Filter by teen alias…" className="!min-h-[40px] w-64 text-body-sm" />
          <Select value={days} onChange={(e) => setDays(Number(e.target.value))} className="!min-h-[40px] !py-1.5 w-40 text-body-sm"><option value={1}>Last 24 hours</option><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={3650}>All time</option></Select>
        </Card>
        <Card className="overflow-hidden">
          {rows.length === 0 ? <Empty icon="history" title="No record views in this range" /> : (
            <table className="w-full">
              <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Viewed by</th><th className="px-4">Teen alias</th><th className="px-4">When</th><th className="px-6">From screen</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {rows.slice(0, 300).map((a) => (
                  <tr key={a.id} className="font-body text-body-sm"><td className="px-6 py-3.5 font-label text-label-md">{a.actorName} ({role(a.actorRole)})</td><td className="px-4 font-label text-label-md">{a.alias}</td><td className="px-4 text-on-surface-variant">{fmtWhen(a.at)}</td><td className="px-6"><Badge tone="peach">{a.screen}</Badge></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </>
  );
}

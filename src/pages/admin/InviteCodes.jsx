import { useState } from 'react';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { createCode, updateCode, watchCodes } from '../../lib/api';
import { AGE_BANDS, cx, fmtDate, toDateInput } from '../../lib/util';
import { Badge, Button, Card, Field, Icon, Input, useToast } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

export default function InviteCodes() {
  const { orgId, org } = useSession();
  const codes = useWatch((cb) => watchCodes(orgId, cb), [orgId], []);
  const [f, setF] = useState({ centre: '', ageBand: '12-14', maxUses: 50, expires: toDateInput(Date.now() + 120 * 864e5) });
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [toast, showToast] = useToast();
  const status = (c) => (!c.active ? ['grey', 'Archived'] : c.uses >= c.maxUses ? ['marigold', 'Full'] : c.expiresAt < Date.now() ? ['grey', 'Expired'] : ['sage', 'Active']);
  const active = codes.filter((c) => status(c)[1] === 'Active').length;
  const card = preview || codes[0];

  async function create(e) {
    e.preventDefault();
    if (!f.centre.trim()) return;
    setBusy(true);
    const code = await createCode(orgId, { centre: f.centre.trim(), ageBand: f.ageBand, maxUses: f.maxUses, expiresAt: new Date(f.expires).getTime() + 864e5 - 1 });
    setBusy(false); showToast(`Code ${code} created`); setF({ ...f, centre: '' });
  }

  return (
    <>
      <PageHeader title="Invite codes" sub="Create school or centre codes so teens join their right age group."><Badge tone="sage" className="!px-3.5 !py-1.5"><Icon name="check_circle" className="text-[16px]" />{active} active codes</Badge></PageHeader>
      <div className="p-8 grid grid-cols-12 gap-6 items-start print:block">
        <Card as="form" onSubmit={create} className="col-span-12 lg:col-span-4 p-6 flex flex-col gap-4 print:hidden">
          <h2 className="font-headline text-title-lg">Create code</h2>
          <Field label="Centre or school"><Input value={f.centre} onChange={(e) => setF({ ...f, centre: e.target.value })} placeholder="Sarvodaya Vidyalaya, Delhi" required /></Field>
          <div className="flex flex-col gap-1.5"><span className="font-label text-label-md">Age band</span>
            <div className="grid grid-cols-2 gap-2">{Object.entries(AGE_BANDS).map(([k, l]) => <button key={k} type="button" onClick={() => setF({ ...f, ageBand: k })} className={cx('h-10 rounded-full font-label text-label-md border', f.ageBand === k ? 'bg-primary border-primary' : 'bg-surface border-outline')}>{l.replace('Ages ', '')} years</button>)}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Max uses"><Input type="number" min={1} max={1000} value={f.maxUses} onChange={(e) => setF({ ...f, maxUses: e.target.value })} /></Field>
            <Field label="Expiry"><Input type="date" value={f.expires} onChange={(e) => setF({ ...f, expires: e.target.value })} /></Field>
          </div>
          <Button type="submit" loading={busy}>Create invite code</Button>
        </Card>
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          <Card className="overflow-hidden print:hidden">
            <table className="w-full">
              <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-5 py-3">Code</th><th className="px-3">Centre / school</th><th className="px-3">Uses</th><th className="px-3">Expiry</th><th className="px-3">Status</th><th className="px-5 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {codes.map((c) => {
                  const [tone, l] = status(c);
                  return (
                    <tr key={c.id} className="font-body text-body-sm">
                      <td className="px-5 py-3"><button type="button" onClick={() => setPreview(c)} className="text-left"><span className="block font-mono font-bold text-label-lg">{c.id}</span><span className="text-label-sm text-on-surface-variant">{AGE_BANDS[c.ageBand]}</span></button></td>
                      <td className="px-3">{c.centre}</td>
                      <td className="px-3 font-label">{c.uses} / {c.maxUses}</td>
                      <td className="px-3">{fmtDate(c.expiresAt)}</td>
                      <td className="px-3"><Badge tone={tone}>{l}</Badge></td>
                      <td className="px-5 text-right"><span className="inline-flex gap-1.5">
                        <Button size="sm" variant="secondary" onClick={() => { navigator.clipboard?.writeText(c.id); showToast('Copied'); }}>Copy</Button>
                        {c.active ? <Button size="sm" variant={l === 'Active' ? 'danger' : 'ghost'} onClick={() => updateCode(c.id, { active: false })}>{l === 'Active' ? 'Revoke' : 'Archive'}</Button>
                          : <Button size="sm" variant="ghost" onClick={() => updateCode(c.id, { active: true })}>Restore</Button>}
                      </span></td>
                    </tr>
                  );
                })}
                {codes.length === 0 && <tr><td colSpan={6} className="px-5 py-6 text-on-surface-variant">No codes yet — create your first one.</td></tr>}
              </tbody>
            </table>
          </Card>
          {card && (
            <Card className="p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between print:hidden"><div><h2 className="font-headline text-title-lg">Printable code card</h2><p className="font-body text-body-sm text-on-surface-variant">Hand out or pin on noticeboards at the centre. Click a code to preview it.</p></div><Button variant="secondary" icon="print" onClick={() => window.print()}>Print card</Button></div>
              <div className="rounded-lg border-2 border-dashed border-primary/50 bg-card-peach/50 p-6 flex items-center justify-between gap-6">
                <div className="flex flex-col gap-2">
                  <span className="self-start px-3 py-1 rounded-full bg-surface-container-low font-label text-label-sm">{org?.name} × TruCare</span>
                  <p className="font-headline text-headline-md">Join your safe space</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{card.centre} · {AGE_BANDS[card.ageBand]} · Valid till {fmtDate(card.expiresAt)}</p>
                  <p className="font-body text-label-sm text-on-surface-variant">Go to TruCare → “Join with my NGO code”</p>
                </div>
                <div className="bg-card-peach rounded-md px-6 py-4 text-center border border-outline"><p className="font-label text-label-sm text-on-surface-variant">Invite code</p><p className="font-mono text-mono-lg">{card.id}</p></div>
              </div>
            </Card>
          )}
        </div>
      </div>
      {toast}
    </>
  );
}

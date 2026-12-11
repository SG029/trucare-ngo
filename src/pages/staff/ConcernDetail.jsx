import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { addConcernAction, logAudit, updateConcern, watchConcern } from '../../lib/api';
import { AGE_BANDS, cx, fmtWhen, toDateInput } from '../../lib/util';
import { Badge, Button, Card, Empty, Input, Select, Spinner, Textarea, useToast } from '../../components/ui';
import { PageHeader } from '../../components/chrome';
import { URGENCY_TONE } from './Concerns';

export default function ConcernDetail() {
  const { id } = useParams();
  const { member, orgId } = useSession();
  const c = useWatch((cb) => watchConcern(orgId, id, cb), [orgId, id], undefined);
  const [action, setAction] = useState('');
  const [legal, setLegal] = useState(null);
  const [toast, showToast] = useToast();
  useEffect(() => { if (c) { logAudit(orgId, member, { kidUid: c.kidUid, alias: c.alias, screen: 'Concern detail' }); setLegal(c.legal || { decision: '', reason: '', date: Date.now() }); } }, [c?.id]); // eslint-disable-line
  if (c === undefined) return <div className="flex justify-center py-24 text-primary"><Spinner /></div>;
  if (!c) return <Empty title="Concern not found" />;

  return (
    <>
      <PageHeader back="/staff/concerns" title={<>{c.alias} · {AGE_BANDS[c.ageBand] || ''}<Badge tone="peach">{c.category}</Badge><Badge tone={URGENCY_TONE[c.urgency]}>{c.urgency}</Badge></>}>
        <span className="font-label text-label-sm text-on-surface-variant">Status</span>
        <Select value={c.status} onChange={(e) => updateConcern(orgId, id, { status: e.target.value })} className="!min-h-[38px] !py-1 w-40 text-body-sm"><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option></Select>
      </PageHeader>
      <div className="p-8 grid grid-cols-12 gap-6 items-start">
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          <Card className="p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">Counsellor report</h2><span className="font-body text-label-sm text-on-surface-variant">Raised by {c.raisedByName} · {fmtWhen(c.createdAt)}</span></div>
            <p className="font-body text-body-md whitespace-pre-wrap">{c.description}</p>
          </Card>
          <Card className="p-6 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg">Linked chat excerpt</h2>
            {(!c.excerpt || c.excerpt.length === 0) ? <p className="font-body text-body-sm text-on-surface-variant">No chat excerpt linked.</p> : (
              <div className="bg-card-peach rounded-md p-4 flex flex-col gap-3">
                {c.excerpt.map((m, i) => (
                  <div key={i} className={cx('rounded-md px-4 py-3', m.who === c.alias ? 'bg-[#FFD6C6]' : 'bg-surface-container-low')}>
                    <p className="font-label text-label-sm text-on-surface-variant">{m.who} · {fmtWhen(m.at)}</p>
                    <p className="font-body text-body-md mt-1">{m.text}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <Card className="p-6 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg">Action timeline</h2>
            {(c.actions || []).length === 0 && <p className="font-body text-body-sm text-on-surface-variant">No actions recorded yet.</p>}
            {[...(c.actions || [])].sort((a, b) => b.at - a.at).map((a, i) => (
              <div key={i} className="bg-card-peach rounded-md px-4 py-3"><p className="font-label text-label-sm">{fmtWhen(a.at)} · {a.by}</p><p className="font-body text-body-sm mt-1">{a.text}</p></div>
            ))}
            <div className="border-t border-outline-variant pt-3 flex flex-col gap-2">
              <span className="font-label text-label-md">Add action</span>
              <Textarea value={action} onChange={(e) => setAction(e.target.value)} placeholder="Record step taken…" />
              <Button size="sm" className="self-end" disabled={!action.trim()} onClick={async () => { await addConcernAction(orgId, id, member, action); if (c.status === 'new') await updateConcern(orgId, id, { status: 'in_progress' }); setAction(''); }}>Save action</Button>
            </div>
          </Card>
          {legal && (
            <section className="bg-card-peach rounded-lg p-6 flex flex-col gap-3">
              <h2 className="font-headline text-title-lg">Legal reporting decision</h2>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-surface-container-low">
                {[['reported_pocso', 'Reported under POCSO'], ['not_required', 'Not required']].map(([k, l]) => (
                  <button key={k} type="button" onClick={() => setLegal({ ...legal, decision: k })} aria-pressed={legal.decision === k}
                    className={cx('py-2 rounded-full font-label text-label-sm', legal.decision === k ? (k === 'reported_pocso' ? 'bg-error text-white' : 'bg-tertiary text-on-tertiary') : '')}>{l}</button>
                ))}
              </div>
              <Input value={legal.reason} onChange={(e) => setLegal({ ...legal, reason: e.target.value })} placeholder={legal.decision === 'reported_pocso' ? 'e.g. Escalated to District Child Protection Unit' : 'Reason'} />
              <Input type="date" value={toDateInput(legal.date || Date.now())} onChange={(e) => setLegal({ ...legal, date: new Date(e.target.value).getTime() })} />
              <div className="flex items-center justify-between">
                <p className="font-body text-label-sm text-on-surface-variant">The NGO decides on legal reports.</p>
                <Button size="sm" disabled={!legal.decision} onClick={async () => { await updateConcern(orgId, id, { legal }); await addConcernAction(orgId, id, member, `Legal decision recorded: ${legal.decision === 'reported_pocso' ? 'Reported under POCSO' : 'Not required'}${legal.reason ? ` — ${legal.reason}` : ''}`); showToast('Decision saved'); }}>Save decision</Button>
              </div>
            </section>
          )}
        </div>
      </div>
      {toast}
    </>
  );
}

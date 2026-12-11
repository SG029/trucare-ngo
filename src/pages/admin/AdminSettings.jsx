import { useEffect, useState } from 'react';
import { useSession } from '../../lib/session';
import { updateOrg } from '../../lib/api';
import { IS_DEMO } from '../../lib/config';
import { Alert, Button, Card, Field, Input, Select, useToast } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

const hours = [...Array(24)].map((_, h) => [h, `${h % 12 || 12}:00 ${h >= 12 ? 'PM' : 'AM'}`]);

export default function AdminSettings() {
  const { org, orgId } = useSession();
  const [f, setF] = useState(null);
  const [toast, showToast] = useToast();
  useEffect(() => { if (org && !f) setF({ name: org.name || '', city: org.city || '', start: org.officeHours?.start ?? 9, end: org.officeHours?.end ?? 21 }); }, [org]); // eslint-disable-line
  if (!f) return null;
  return (
    <>
      <PageHeader title="Settings" />
      <div className="p-8 max-w-2xl flex flex-col gap-6">
        <Card className="p-7 flex flex-col gap-4">
          <h2 className="font-headline text-title-lg">Organisation</h2>
          <Field label="NGO name" hint="Shown to teens, guardians and counsellors."><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="City"><Input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
          <h2 className="font-headline text-title-lg mt-2">Counsellor hours</h2>
          <p className="font-body text-body-sm text-on-surface-variant -mt-2">Outside these hours, teens see “Counsellors are back at …” with helplines and can leave a message.</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Opens"><Select value={f.start} onChange={(e) => setF({ ...f, start: Number(e.target.value) })}>{hours.map(([h, l]) => <option key={h} value={h}>{l}</option>)}</Select></Field>
            <Field label="Closes"><Select value={f.end} onChange={(e) => setF({ ...f, end: Number(e.target.value) })}>{hours.map(([h, l]) => <option key={h} value={h}>{l}</option>)}</Select></Field>
          </div>
          <Button className="self-start" onClick={async () => { await updateOrg(orgId, { name: f.name.trim(), city: f.city.trim(), officeHours: { start: f.start, end: f.end } }); showToast('Settings saved'); }}>Save</Button>
        </Card>
        {IS_DEMO && (
          <Card className="p-7 flex flex-col gap-3">
            <h2 className="font-headline text-title-lg">Demo data</h2>
            <Alert tone="marigold" icon="science">Demo mode keeps everything in this browser. Reset to restore the original sample NGO, teens and counsellors.</Alert>
            <Button variant="secondary" className="self-start" onClick={async () => { const { ensureDemoSeed } = await import('../../lib/seed'); await ensureDemoSeed(true); window.location.href = '/login'; }}>Reset demo data</Button>
          </Card>
        )}
      </div>
      {toast}
    </>
  );
}

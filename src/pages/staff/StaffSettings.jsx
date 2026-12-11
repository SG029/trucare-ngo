import { useState } from 'react';
import { useSession } from '../../lib/session';
import { updateMember } from '../../lib/api';
import { Button, Card, Field, Input, StaffAvatar, Textarea, useToast } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

export default function StaffSettings() {
  const { member, orgId, user } = useSession();
  const [f, setF] = useState({ name: member.name || '', bio: member.bio || '', photo: member.photo || '' });
  const [busy, setBusy] = useState(false);
  const [toast, showToast] = useToast();
  return (
    <>
      <PageHeader title="Settings" />
      <div className="p-8 max-w-2xl">
        <Card className="p-7 flex flex-col gap-5">
          <div className="flex items-center gap-4"><StaffAvatar person={{ ...member, ...f }} size="xl" /><div><p className="font-headline text-headline-md">{f.name}</p><p className="font-body text-body-sm text-on-surface-variant">{user.email} · {member.role === 'safeguarding' ? 'Safeguarding lead' : 'Counsellor'}</p></div></div>
          <Field label="Display name" hint="Teens see this name."><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Short bio" hint="Shown to teens on your profile card."><Textarea value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} maxLength={240} /></Field>
          <Field label="Photo URL (optional)" hint="A friendly, professional photo or illustration. Leave empty to show your initials."><Input value={f.photo} onChange={(e) => setF({ ...f, photo: e.target.value })} placeholder="https://…" /></Field>
          <Button className="self-start" loading={busy} onClick={async () => { setBusy(true); await updateMember(orgId, member.id, { name: f.name.trim(), bio: f.bio.trim(), photo: f.photo.trim() || null }); setBusy(false); showToast('Profile saved'); }}>Save</Button>
        </Card>
      </div>
      {toast}
    </>
  );
}

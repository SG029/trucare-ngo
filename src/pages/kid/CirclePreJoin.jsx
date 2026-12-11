import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch, canJoinCircle } from '../../lib/hooks';
import { joinCircleRoom, rsvp, watchCircle } from '../../lib/api';
import { cx, fmtWhen, topicOf } from '../../lib/util';
import { Alert, Badge, Button, Card, Checkbox, Icon, Spinner } from '../../components/ui';

const RULES = [
  ['no_photography', 'No screenshots or recording', 'Keep everyone’s moments private.'],
  ['sentiment_satisfied', 'Be kind', 'Listen without teasing or judging.'],
  ['lock', 'What’s said here stays here', 'Don’t share others’ stories outside.'],
  ['back_hand', 'Raise your hand privately', 'If you need help, only the counsellor sees it.'],
];

export default function CirclePreJoin() {
  const { id } = useParams();
  const nav = useNavigate();
  const { member, orgId } = useSession();
  const c = useWatch((cb) => watchCircle(orgId, id, cb), [orgId, id], undefined);
  const [agree, setAgree] = useState(false);
  const [mode, setMode] = useState('text');
  const [busy, setBusy] = useState(false);
  if (c === undefined) return <div className="flex justify-center py-24 text-primary"><Spinner /></div>;
  if (!c || c.ageBand !== member.ageBand) return <Card className="p-10">This circle isn’t available.</Card>;
  const open = canJoinCircle(c);

  async function join() {
    setBusy(true);
    if (!c.rsvps?.includes(member.id)) await rsvp(orgId, c, member, true);
    await joinCircleRoom(orgId, c.id, member, mode);
    nav(`/app/circles/${c.id}/room`, { replace: true });
  }

  return (
    <Card className="max-w-3xl mx-auto p-8 md:p-10 flex flex-col gap-6 animate-pop-in">
      <div className="text-center flex flex-col items-center gap-2">
        <Badge tone="peach">{topicOf(c.topic).label} · Joining as {member.alias}</Badge>
        <h1 className="font-headline text-headline-lg">Before you join</h1>
        <p className="font-body text-body-md text-on-surface-variant">Four simple agreements that keep every circle safe for everyone.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {RULES.map(([i, t, d]) => (
          <div key={t} className="bg-card-peach rounded-md p-4 flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center shrink-0"><Icon name={i} className="text-[20px]" /></span>
            <span><span className="block font-label text-label-lg">{t}</span><span className="font-body text-body-sm text-on-surface-variant">{d}</span></span>
          </div>
        ))}
      </div>
      <Checkbox checked={agree} onChange={setAgree} className="bg-surface-container rounded-md px-4 py-3"><span className="font-label text-label-lg">I agree to follow these circle rules</span></Checkbox>
      <div className="flex flex-col gap-3">
        <h2 className="font-headline text-headline-md">How do you want to join?</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {[['text', 'chat', 'Text only', 'Low data · Easy typing', true], ['audio', 'mic', 'Audio', 'Coming soon', false], ['video', 'videocam', 'Video', 'Coming soon', false]].map(([k, i, t, d, enabled]) => (
            <button key={k} type="button" disabled={!enabled} onClick={() => setMode(k)} aria-pressed={mode === k}
              className={cx('relative text-left rounded-md p-4 border-2 flex flex-col gap-2 transition-colors', mode === k ? 'border-primary bg-card-peach' : 'border-outline-variant bg-surface', !enabled && 'opacity-55 cursor-not-allowed')}>
              <span className="flex items-center justify-between"><Icon name={i} />{k === 'text' && <Badge tone="sage">Recommended</Badge>}{!enabled && <Badge tone="grey">Soon</Badge>}</span>
              <span className="font-headline text-title-lg">{t}</span>
              <span className="font-body text-body-sm text-on-surface-variant">{d}</span>
            </button>
          ))}
        </div>
      </div>
      {!open && <Alert tone="marigold" icon="schedule">This circle opens 10 minutes before it starts ({fmtWhen(c.start)}).</Alert>}
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={() => nav(-1)}>Back</Button>
        <Button disabled={!agree || !open} loading={busy} onClick={join}>Join circle</Button>
      </div>
    </Card>
  );
}

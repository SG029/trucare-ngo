import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useStaffList, useWatch, useNow } from '../../lib/hooks';
import { joinCircleRoom, leaveCircleRoom, raiseHand, sendCircleMessage, watchCircle, watchCircleMessages, watchParticipants } from '../../lib/api';
import { topicOf } from '../../lib/util';
import { Alert, Badge, Button, Card, Icon, Spinner } from '../../components/ui';
import { CircleChat, CircleViz, timeLeft } from '../../components/circle';
import { GetHelpButton } from '../../components/chrome';

export default function CircleRoom() {
  const { id } = useParams();
  const nav = useNavigate();
  const { member, orgId } = useSession();
  const c = useWatch((cb) => watchCircle(orgId, id, cb), [orgId, id], undefined);
  const peopleRaw = useWatch((cb) => watchParticipants(orgId, id, cb), [orgId, id], undefined);
  const people = peopleRaw || [];
  const peopleLoaded = peopleRaw !== undefined;
  const messages = useWatch((cb) => watchCircleMessages(orgId, id, cb), [orgId, id], undefined);
  const staff = useStaffList(orgId);
  const now = useNow(1000);
  const [text, setText] = useState('');
  const [hand, setHand] = useState(false);

  const me = people.find((p) => p.id === member.id);
  // Mark this teen as present whenever they're on the room page (also after a reload, or after React
  // re-mounts the page in development), unless the host removed them or the circle has ended.
  const needsSeat = !!c && c.ageBand === member.ageBand && c.status !== 'ended' && peopleLoaded && (!me || (!me.present && !me.removed));
  useEffect(() => { if (needsSeat) joinCircleRoom(orgId, id, member, me?.mode || 'text').catch(() => {}); }, [needsSeat]); // eslint-disable-line
  useEffect(() => () => { leaveCircleRoom(orgId, id, member.id); }, [orgId, id, member.id]);
  useEffect(() => { if (c?.status === 'ended') nav(`/app/circles/${id}/after`, { replace: true, state: { hand } }); }, [c?.status]); // eslint-disable-line

  if (c === undefined) return <div className="flex justify-center py-24 text-primary"><Spinner /></div>;
  if (!c || c.ageBand !== member.ageBand) return <Navigate to="/app/circles" replace />;
  if (me?.removed) {
    return <Card className="max-w-lg mx-auto p-10 text-center flex flex-col gap-4 items-center"><Icon name="front_hand" className="text-5xl text-primary" /><h1 className="font-headline text-headline-md">The counsellor has paused your place in this circle.</h1><p className="font-body text-body-md text-on-surface-variant">They’ll message you privately. You’re not in trouble — if you need help now, use Get help.</p><Button to="/app">Back home</Button></Card>;
  }

  const host = staff.find((s) => s.id === c.hostId) || { name: c.hostName };
  const present = people.filter((p) => p.present && !p.removed).map((p) => ({ ...p })).sort((a, b) => a.joinedAt - b.joinedAt);
  const leave = async () => { await leaveCircleRoom(orgId, id, member.id); nav(`/app/circles/${id}/after`, { state: { hand } }); };

  async function send(e) {
    e.preventDefault();
    const t = text; setText('');
    await sendCircleMessage(orgId, id, { uid: member.id, alias: member.alias, avatar: member.avatar, role: 'kid', text: t });
  }

  return (
    <div className="flex flex-col gap-6 animate-pop-in">
      <Card className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-headline text-title-lg">{topicOf(c.topic).label} · {c.title}</h1>
          <Badge tone="marigold">{c.status === 'live' ? timeLeft(c, now) : 'Waiting for host to start'}</Badge>
          <Badge tone="sage"><Icon name="videocam_off" className="text-[14px]" />Not recorded</Badge>
        </div>
        <div className="flex items-center gap-2"><GetHelpButton size="md" /><Button variant="soft" icon="logout" onClick={leave}>Leave</Button></div>
      </Card>
      <div className="grid grid-cols-12 gap-6 items-stretch">
        <Card className="col-span-12 lg:col-span-5 p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">In the circle</h2><span className="font-label text-label-sm text-on-surface-variant">{present.length} here · Text mode</span></div>
          <CircleViz host={host} people={present} meId={member.id} />
          <div className="bg-card-peach rounded-md p-4 flex flex-col items-center gap-2">
            <Button variant="white" size="lg" className="w-full" disabled={hand} onClick={async () => { await raiseHand(orgId, c, member); setHand(true); }}>
              {hand ? '✋ Hand raised — the counsellor will reach out' : '✋ Raise hand privately'}
            </Button>
            <span className="font-body text-body-sm text-on-surface-variant">Only the counsellor sees this</span>
          </div>
        </Card>
        <Card className="col-span-12 lg:col-span-7 flex flex-col h-[560px] overflow-hidden">
          {messages === undefined ? <div className="flex-1 flex items-center justify-center text-primary"><Spinner /></div> : <CircleChat messages={messages} meId={member.id} />}
          {me?.muted && <Alert tone="marigold" icon="mic_off" className="mx-4 mb-2">The counsellor has paused messages for a moment. You can still read along.</Alert>}
          <form onSubmit={send} className="flex items-center gap-2 p-4 border-t border-outline-variant">
            <span className="w-11 h-11 rounded-full bg-card-peach flex items-center justify-center opacity-60" title="Audio coming soon"><Icon name="mic_off" className="text-[20px]" /></span>
            <span className="w-11 h-11 rounded-full bg-card-peach flex items-center justify-center opacity-60" title="Video coming soon"><Icon name="videocam_off" className="text-[20px]" /></span>
            <input value={text} onChange={(e) => setText(e.target.value)} disabled={me?.muted || c.status !== 'live'} maxLength={1000} aria-label="Message the circle"
              placeholder={c.status === 'live' ? 'Share a thought with the circle…' : 'You can chat once the host starts'}
              className="flex-1 h-12 rounded-full bg-surface border border-outline px-5 font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60" />
            <Button type="submit" size="lg" iconRight="send" disabled={!text.trim() || me?.muted || c.status !== 'live'}>Send</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch, useNow } from '../../lib/hooks';
import { assignKid, sendCircleMessage, setParticipant, updateCircle, updateHand, watchCircle, watchCircleHands, watchCircleMessages, watchParticipants } from '../../lib/api';
import { ago, topicOf } from '../../lib/util';
import { Badge, Button, Card, EmojiAvatar, Empty, Icon, Spinner } from '../../components/ui';
import { CircleChat, CircleViz, timeLeft } from '../../components/circle';
import { PageHeader } from '../../components/chrome';
import { Composer } from '../kid/Talk';

export default function HostRoom() {
  const { id } = useParams();
  const nav = useNavigate();
  const { member, orgId } = useSession();
  const c = useWatch((cb) => watchCircle(orgId, id, cb), [orgId, id], undefined);
  const people = useWatch((cb) => watchParticipants(orgId, id, cb), [orgId, id], []);
  const messages = useWatch((cb) => watchCircleMessages(orgId, id, cb), [orgId, id], undefined);
  const hands = useWatch((cb) => watchCircleHands(orgId, id, cb), [orgId, id], []);
  const now = useNow(1000);
  if (c === undefined) return <div className="flex justify-center py-24 text-primary"><Spinner /></div>;
  if (!c) return <Empty title="Circle not found" />;
  if (c.hostId !== member.id && member.role !== 'safeguarding') return <div className="p-8"><Card><Empty icon="lock" title="Only the host can open this room">This circle is hosted by {c.hostName}.</Empty></Card></div>;
  const present = people.filter((p) => p.present && !p.removed).sort((a, b) => a.joinedAt - b.joinedAt);
  const active = hands.filter((h) => h.status === 'new');

  async function followUp(h) {
    await assignKid(orgId, { id: h.kidUid, alias: h.alias, avatar: h.avatar, ageBand: c.ageBand }, member, 'Host circle room');
    await updateHand(orgId, h.id, { status: 'messaged' });
    nav(`/staff/kids/${h.kidUid}`);
  }

  return (
    <>
      <PageHeader back="/staff/circles" title={<>{topicOf(c.topic).label} · {c.title}<Badge tone="sage"><Icon name="videocam_off" className="text-[14px]" />Not recorded</Badge></>}>
        {c.status === 'live'
          ? <><Badge tone="marigold" className="!text-label-md !px-3 !py-1">{timeLeft(c, now)}</Badge><Button variant="danger" icon="call_end" onClick={async () => { await updateCircle(orgId, id, { status: 'ended', endedAt: Date.now(), attended: people.filter((p) => !p.removed).length }); nav('/staff/circles'); }}>End circle</Button></>
          : c.status === 'ended' ? <Badge tone="grey">Ended</Badge>
            : <Button icon="play_arrow" onClick={() => updateCircle(orgId, id, { status: 'live', startedAt: Date.now() })}>Start circle</Button>}
      </PageHeader>
      <div className="p-6 grid grid-cols-12 gap-5">
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-5">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2"><h2 className="font-headline text-title-lg">Participants ({present.length} teens)</h2><span className="font-label text-label-sm text-on-surface-variant">Hover a teen to mute or remove</span></div>
            <CircleViz host={member} hostLabel="Host" people={present} size={340}
              onAction={(a, p) => (a === 'mute' ? setParticipant(orgId, id, p.id, { muted: !p.muted }) : window.confirm(`Remove ${p.alias} from this circle? They’ll see a kind message and you can follow up 1:1.`) && setParticipant(orgId, id, p.id, { removed: true, present: false }))} />
          </Card>
          <Card className="flex flex-col h-[420px] overflow-hidden">
            {messages === undefined ? <div className="flex-1 flex items-center justify-center text-primary"><Spinner /></div> : <CircleChat messages={messages} meId={member.id} />}
            <Composer placeholder={c.status === 'live' ? 'Message the circle as host…' : 'Start the circle to chat'} disabled={c.status !== 'live'}
              onSend={(text) => sendCircleMessage(orgId, id, { uid: member.id, alias: member.name.split(' ')[0], role: 'staff', text })} />
          </Card>
        </div>
        <Card className="col-span-12 xl:col-span-4 p-6 flex flex-col gap-4 self-start">
          <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">Raised hands (private)</h2><Badge tone="peach">{active.length} active</Badge></div>
          <p className="font-body text-body-sm text-on-surface-variant">Only you can see these requests. Follow up in a private 1:1 chat.</p>
          {hands.length === 0 && <p className="font-body text-body-sm text-on-surface-variant">No raised hands yet.</p>}
          {hands.map((h) => (
            <div key={h.id} className="bg-card-peach rounded-md px-4 py-3 flex items-center gap-3">
              <EmojiAvatar emoji={h.avatar} size="sm" />
              <div className="flex-1"><p className="font-label text-label-lg">{h.alias}</p><p className="font-body text-label-sm text-on-surface-variant">Raised {ago(h.createdAt)}</p></div>
              {h.status === 'new' ? <Button size="sm" onClick={() => followUp(h)}>Follow up 1:1</Button> : <Badge tone="sage">{h.status}</Badge>}
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

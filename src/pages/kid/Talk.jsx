import { useEffect, useRef, useState } from 'react';
import { useSession } from '../../lib/session';
import { useChat, useOrg, useStaffList, useWatch, withinHours, nextOpenLabel, useNow } from '../../lib/hooks';
import { cancelRequest, markChatRead, requestTalk, sendMessage, watchKidBookings, watchMessages, watchMyRequest } from '../../lib/api';
import { HELPLINES } from '../../lib/config';
import { cx, fmtTime, fmtWhen, fmtDay } from '../../lib/util';
import { Badge, Button, Card, Icon, Spinner, StaffAvatar, Textarea } from '../../components/ui';

function HelplineCard({ title = 'If it’s urgent, call now', compact }) {
  return (
    <section className="bg-card-peach rounded-lg p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-3 font-headline text-title-lg"><span className="w-9 h-9 rounded-full bg-error text-white flex items-center justify-center"><Icon name="call" className="text-[18px]" /></span>{title}</h2>
        {compact && <Badge tone="sage">Available 24/7</Badge>}
      </div>
      {!compact && <p className="font-body text-body-sm text-on-surface-variant -mt-2">Free, confidential 24/7 helplines across India.</p>}
      {HELPLINES.map((h) => (
        <a key={h.id} href={`tel:${h.number}`} className="flex items-center justify-between bg-surface-container-low rounded-md px-4 py-3 hover:-translate-y-0.5 transition-transform">
          <span className="font-label text-label-lg">{h.name}</span><span className="font-mono text-[20px] font-bold">{h.number}</span>
        </a>
      ))}
    </section>
  );
}

export function ChatThread({ messages, meRole, otherName, compact }) {
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages?.length]);
  if (!messages) return <div className="flex-1 flex items-center justify-center text-primary"><Spinner /></div>;
  return (
    <div className={cx('flex-1 overflow-y-auto scroll-thin flex flex-col gap-4', compact ? 'p-4' : 'p-6')}>
      {messages.length === 0 && <p className="m-auto font-body text-body-sm text-on-surface-variant text-center max-w-xs">Say hi 👋 — anything you share here stays between you and {otherName || 'your counsellor'}.</p>}
      {messages.map((m) => {
        const mine = m.role === meRole;
        return (
          <div key={m.id} className={cx('flex flex-col max-w-[78%] gap-1', mine ? 'self-end items-end' : 'self-start items-start')}>
            <div className={cx('px-4 py-3 rounded-lg font-body text-body-md whitespace-pre-wrap break-words shadow-[0_4px_12px_-6px_rgba(59,42,63,0.15)]', mine ? 'bg-primary text-on-primary rounded-br-sm' : 'bg-card-peach text-on-surface rounded-bl-sm')}>{m.text}</div>
            <span className="font-label text-label-sm text-on-surface-variant">{fmtDay(m.at) === 'Today' ? fmtTime(m.at) : fmtWhen(m.at)}</span>
          </div>
        );
      })}
      <div ref={end} />
    </div>
  );
}

export function Composer({ onSend, placeholder, disabled }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true); const t = text; setText('');
    try { await onSend(t); } catch (ex) { setText(t); alert(ex.message); }
    setBusy(false);
  }
  return (
    <form onSubmit={send} className="flex items-center gap-3 p-4 border-t border-outline-variant">
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} disabled={disabled} maxLength={2000} aria-label="Message"
        className="flex-1 h-12 rounded-full bg-surface border border-outline px-5 font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60" />
      <Button type="submit" size="lg" iconRight="send" disabled={disabled || !text.trim()} loading={busy}>Send</Button>
    </form>
  );
}

export default function Talk() {
  const { member, orgId, t } = useSession();
  const org = useOrg(orgId);
  const staff = useStaffList(orgId);
  const chat = useChat(orgId, member.id);
  const req = useWatch((cb) => watchMyRequest(orgId, member.id, cb), [orgId, member.id], undefined);
  const messages = useWatch((cb) => watchMessages(orgId, member.id, cb), [orgId, member.id], undefined);
  const bookings = useWatch((cb) => watchKidBookings(orgId, member.id, cb), [orgId, member.id], []);
  const now = useNow();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const counsellor = staff.find((s) => s.id === (chat?.counsellorId || member.counsellorId));
  const anyOnline = staff.some((s) => s.online);
  const open = withinHours(org, now) && anyOnline;

  useEffect(() => { if (chat?.unreadForKid) markChatRead(orgId, member.id, 'kid'); }, [chat?.unreadForKid, messages?.length]); // eslint-disable-line

  if (req === undefined || chat === undefined) return <div className="flex justify-center py-24 text-primary"><Spinner /></div>;

  // 1. waiting in the queue
  if (req) {
    const mins = Math.max(0, Math.round((now - req.createdAt) / 60000));
    return (
      <div className="grid grid-cols-12 gap-6 animate-pop-in">
        <Card as="section" className="col-span-12 lg:col-span-8 p-10 flex flex-col items-center text-center gap-5">
          <img src="/img/sunrise.webp" alt="" className="w-56 aspect-[4/3] object-cover rounded-md shadow-lift" />
          <div className="flex gap-1.5" aria-hidden="true">{['bg-primary', 'bg-secondary', 'bg-tertiary'].map((c, i) => <span key={c} className={cx('w-2.5 h-2.5 rounded-full animate-bounce-dot', c)} style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
          <h1 className="font-headline text-headline-lg max-w-md">{open ? t("We've let the counsellors know. Someone will reply soon.") : 'Your message is safe with us. A counsellor will see it first thing.'}</h1>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary-container font-label text-label-md"><Icon name="schedule" className="text-[18px]" />{open ? `Typical wait time: 3–5 minutes · waiting ${mins}m` : `Counsellors are back at ${nextOpenLabel(org)}`}</span>
          <Button variant="secondary" onClick={() => cancelRequest(orgId, req.id)}>{t('Cancel request')}</Button>
        </Card>
        <div className="col-span-12 lg:col-span-4"><HelplineCard title={t('If it’s urgent, call now')} /></div>
      </div>
    );
  }

  // 2. no chat yet and outside hours → leave a message
  if ((!chat || !messages?.length) && !open) {
    return (
      <div className="grid grid-cols-12 gap-6 animate-pop-in">
        <Card as="section" className="col-span-12 lg:col-span-8 p-8 flex flex-col gap-5">
          <div className="flex items-center gap-6">
            <div className="w-40 h-32 rounded-md overflow-hidden bg-[#3B2A3F] shrink-0 shadow-lift relative">
              <img src="/img/sunrise.webp" alt="" className="w-full h-full object-cover opacity-70 mix-blend-luminosity" />
              <Icon name="bedtime" className="absolute top-3 right-3 text-secondary text-3xl" fill />
            </div>
            <div>
              <h1 className="font-headline text-headline-lg">Counsellors are back at {nextOpenLabel(org)}.</h1>
              <p className="font-body text-body-md text-on-surface-variant mt-2">Leave a message and your counsellor will see it first thing.</p>
            </div>
          </div>
          <label className="flex flex-col gap-2"><span className="font-label text-label-md">Your private message</span>
            <Textarea rows={5} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write whatever is on your mind right now…" maxLength={2000} />
          </label>
          <Button className="self-end" icon="send" loading={busy} disabled={!note.trim()} onClick={async () => { setBusy(true); await requestTalk(orgId, member, { note, offline: true, reason: 'Left a message after hours' }); setNote(''); setBusy(false); }}>Send message</Button>
        </Card>
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <HelplineCard title="Helplines" compact />
          <section className="bg-tertiary-container rounded-lg p-6 flex flex-col gap-2">
            <h2 className="flex items-center gap-2 font-headline text-title-lg text-on-tertiary-container"><Icon name="air" />Try 4-4-4 breathing</h2>
            <p className="font-body text-body-sm text-on-tertiary-container">Breathe in slowly for 4 seconds, hold gently for 4 seconds, and breathe out for 4 seconds. Repeat three times.</p>
          </section>
        </div>
      </div>
    );
  }

  // 3. no chat yet, counsellors available → start
  if (!chat) {
    return (
      <div className="grid grid-cols-12 gap-6 animate-pop-in">
        <Card as="section" className="col-span-12 lg:col-span-8 p-10 flex flex-col items-center text-center gap-5">
          <img src="/img/teen-cushion.webp" alt="" className="w-56 aspect-[4/3] object-cover rounded-md shadow-lift" />
          <h1 className="font-headline text-headline-lg">{t('Want to talk to someone?')}</h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">Tap below and the next available counsellor from your NGO will reply. It’s private — your parents and other teens never see your chats.</p>
          <Button size="lg" icon="chat_bubble" loading={busy} onClick={async () => { setBusy(true); await requestTalk(orgId, member); setBusy(false); }}>{t('I want to talk')}</Button>
        </Card>
        <div className="col-span-12 lg:col-span-4"><HelplineCard /></div>
      </div>
    );
  }

  // 4. chat
  return (
    <div className="grid grid-cols-12 gap-6 animate-pop-in">
      <Card as="section" className="col-span-12 lg:col-span-8 flex flex-col h-[calc(100vh-170px)] min-h-[520px] overflow-hidden">
        <header className="flex items-center justify-between gap-3 px-6 py-4 border-b border-outline-variant">
          <div className="flex items-center gap-3">
            <StaffAvatar person={counsellor || { name: chat.counsellorName || '?' }} size="md" online={!!counsellor?.online} />
            <div>
              <p className="flex items-center gap-2 font-headline text-title-lg">{counsellor?.name || chat.counsellorName || 'Waiting for a counsellor'}{counsellor && <Badge tone="sage"><Icon name="verified_user" className="text-[14px]" />Verified NGO counsellor</Badge>}</p>
              <p className="font-label text-label-sm text-on-surface-variant">{counsellor?.online ? t('Online now') : 'Will reply when back online'}</p>
            </div>
          </div>
          {!anyOnline && <Button size="sm" variant="soft" icon="notifications_active" onClick={() => requestTalk(orgId, member)}>Ask for anyone available</Button>}
        </header>
        <div className="bg-tertiary-container/70 text-on-tertiary-container font-label text-label-sm flex items-center justify-center gap-2 py-2"><Icon name="lock" className="text-[16px]" />Chats are private and kept safe by your NGO</div>
        <ChatThread messages={messages} meRole="kid" otherName={counsellor?.name} />
        <Composer placeholder={t('Write a message…')} onSend={(text) => sendMessage(orgId, member.id, { uid: member.id, role: 'kid', text, member })} />
      </Card>
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <StaffAvatar person={counsellor || { name: chat.counsellorName || '?' }} size="lg" />
            <div><p className="font-headline text-title-lg">{counsellor?.name || 'Your counsellor'}</p><p className="font-body text-body-sm text-on-surface-variant">Youth counsellor · {org?.name}</p></div>
          </div>
          {counsellor?.bio && <p className="font-body text-body-sm text-on-surface-variant">{counsellor.bio}</p>}
          <Button to="/app/talk/book" icon="event">{t('Book a session')}</Button>
        </Card>
        <section className="bg-card-peach rounded-lg p-6 flex flex-col gap-3">
          <h2 className="font-headline text-title-lg">Upcoming booked sessions</h2>
          {bookings.length === 0 && <p className="font-body text-body-sm text-on-surface-variant">No sessions booked yet.</p>}
          {bookings.map((b) => (
            <div key={b.id} className="bg-surface-container-low rounded-md px-4 py-3 flex items-center justify-between gap-2">
              <span className="flex flex-col"><span className="font-label text-label-md">{fmtWhen(b.start)}</span><span className="font-body text-body-sm text-on-surface-variant capitalize">{b.mode} session ({b.duration} min)</span></span>
              <Badge tone="sage">Confirmed</Badge>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

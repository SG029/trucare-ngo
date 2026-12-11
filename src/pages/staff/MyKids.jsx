import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { addNote, createConcern, logAudit, markChatRead, sendMessage, watchKidBookings, watchMember, watchMessages, watchNotes, watchStaffChats } from '../../lib/api';
import { AGE_BANDS, cx, fmtDate, fmtWhen, ago } from '../../lib/util';
import { Alert, Button, Card, Checkbox, EmojiAvatar, Empty, Field, Icon, Modal, Select, Textarea, useToast } from '../../components/ui';
import { PageHeader, SearchBox } from '../../components/chrome';
import { ChatThread, Composer } from '../kid/Talk';

export default function MyKids() {
  const { kidId } = useParams();
  const nav = useNavigate();
  const { member, orgId } = useSession();
  const chats = useWatch((cb) => watchStaffChats(orgId, member.id, cb), [orgId, member.id], undefined);
  const [q, setQ] = useState('');
  const [concern, setConcern] = useState(false);
  const [toast, showToast] = useToast();
  const sel = kidId || chats?.[0]?.kidUid;
  const chat = chats?.find((c) => c.kidUid === sel);
  const kid = useWatch((cb) => watchMember(orgId, sel, cb), [orgId, sel], null);
  const messages = useWatch((cb) => watchMessages(orgId, sel, cb), [orgId, sel], undefined);
  const notes = useWatch((cb) => watchNotes(orgId, sel, cb), [orgId, sel], []);
  const bookings = useWatch((cb) => watchKidBookings(orgId, sel, cb), [orgId, sel], []);
  const [note, setNote] = useState('');

  useEffect(() => { if (sel && chat) logAudit(orgId, member, { kidUid: sel, alias: chat.alias, screen: 'My kids + chat' }); }, [sel, !!chat]); // eslint-disable-line
  useEffect(() => { if (chat?.unreadForStaff) markChatRead(orgId, sel, 'staff'); }, [chat?.unreadForStaff, messages?.length]); // eslint-disable-line
  useEffect(() => { if (!kidId && chats?.[0]) nav(`/staff/kids/${chats[0].kidUid}`, { replace: true }); }, [kidId, chats?.length]); // eslint-disable-line

  const list = (chats || []).filter((c) => c.alias.toLowerCase().includes(q.toLowerCase()));
  const next = bookings[0];

  return (
    <>
      <PageHeader title="My kids"><SearchBox value={q} onChange={setQ} /></PageHeader>
      {chats && chats.length === 0 ? (
        <div className="p-8"><Card><Empty icon="forum" title="No kids assigned yet">When you claim a teen from the Waiting queue, your chat with them shows up here.</Empty></Card></div>
      ) : (
        <div className="p-6 grid grid-cols-[260px_1fr_320px] gap-5 h-[calc(100vh-72px)] min-h-[560px]">
          <Card className="p-2 overflow-y-auto scroll-thin flex flex-col gap-1">
            {list.map((c) => (
              <Link key={c.kidUid} to={`/staff/kids/${c.kidUid}`} className={cx('flex items-center gap-3 px-3 py-3 rounded-md transition-colors', c.kidUid === sel ? 'bg-card-peach' : 'hover:bg-surface-container')}>
                <EmojiAvatar emoji={c.avatar} size="sm" />
                <span className="flex-1 min-w-0"><span className="block font-label text-label-lg truncate">{c.alias}</span><span className="block font-body text-label-sm text-on-surface-variant truncate">{c.lastText || 'No messages yet'}</span></span>
                {c.unreadForStaff > 0 && <span className="min-w-[22px] h-[22px] rounded-full bg-primary text-on-primary font-label text-label-sm flex items-center justify-center">{c.unreadForStaff}</span>}
              </Link>
            ))}
          </Card>
          <Card className="flex flex-col overflow-hidden">
            {chat ? (
              <>
                <header className="px-5 py-4 border-b border-outline-variant flex items-center gap-3">
                  <EmojiAvatar emoji={chat.avatar} size="md" />
                  <div><p className="font-headline text-title-lg">{chat.alias}</p><p className="font-label text-label-sm text-on-surface-variant">{kid?.lastSeen ? `Last active ${ago(kid.lastSeen)}` : ''}</p></div>
                </header>
                <ChatThread messages={messages} meRole="staff" otherName={chat.alias} compact />
                <Composer placeholder={`Reply to ${chat.alias}…`} onSend={(text) => sendMessage(orgId, sel, { uid: member.id, role: 'staff', text, staff: member })} />
              </>
            ) : <Empty title="Pick a chat" />}
          </Card>
          <Card className="p-5 flex flex-col gap-4 overflow-y-auto scroll-thin">
            <h2 className="font-headline text-title-lg">Kid info</h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-card-peach rounded-md p-3"><p className="font-label text-label-sm text-on-surface-variant">Age band</p><p className="font-label text-label-lg">{AGE_BANDS[kid?.ageBand || chat?.ageBand]?.replace('Ages ', '') || '—'} years</p></div>
              <div className="bg-card-peach rounded-md p-3"><p className="font-label text-label-sm text-on-surface-variant">Joined</p><p className="font-label text-label-lg">{kid?.createdAt ? fmtDate(kid.createdAt) : '—'}</p></div>
            </div>
            <div className="bg-tertiary-container rounded-md px-3 py-2.5 flex items-center justify-between gap-2 font-label text-label-md"><span>Next booking</span><span>{next ? `${fmtWhen(next.start)} · ${next.mode}` : 'None'}</span></div>
            <div className="flex items-center justify-between"><h3 className="font-headline text-title-lg">Private notes</h3><span className="font-label text-label-sm text-on-surface-variant">Only counsellors</span></div>
            <div className="flex flex-col gap-2">
              {notes.map((n) => <div key={n.id} className="bg-surface rounded-md p-3 border border-outline-variant"><p className="font-label text-label-sm text-on-surface-variant">{fmtWhen(n.createdAt)} · {n.authorName}</p><p className="font-body text-body-sm mt-1">{n.text}</p></div>)}
            </div>
            <form onSubmit={async (e) => { e.preventDefault(); if (!note.trim()) return; await addNote(orgId, sel, member, note); setNote(''); }} className="flex flex-col gap-2">
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a private note…" rows={3} />
              <Button type="submit" size="sm" variant="soft" disabled={!note.trim() || !sel}>Save note</Button>
            </form>
            <div className="flex-1" />
            <Button variant="danger" icon="report" disabled={!chat} onClick={() => setConcern(true)} className="w-full">Raise a concern</Button>
          </Card>
        </div>
      )}
      {chat && <ConcernModal open={concern} onClose={() => setConcern(false)} kid={{ id: sel, alias: chat.alias, avatar: chat.avatar, ageBand: chat.ageBand }} messages={messages} onDone={() => { setConcern(false); showToast('Concern sent to your safeguarding lead'); }} />}
      {toast}
    </>
  );
}

export function ConcernModal({ open, onClose, kid, messages, onDone }) {
  const { member, orgId } = useSession();
  const [category, setCategory] = useState('Possible abuse');
  const [urgency, setUrgency] = useState('Urgent');
  const [desc, setDesc] = useState('');
  const [link, setLink] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function send() {
    if (!desc.trim()) { setErr('Please describe what happened.'); return; }
    setBusy(true);
    const excerpt = link && messages ? messages.slice(-4).map((m) => ({ who: m.role === 'kid' ? kid.alias : (m.name || 'Counsellor'), text: m.text, at: m.at })) : [];
    await createConcern(orgId, member, { kidUid: kid.id, alias: kid.alias, avatar: kid.avatar, ageBand: kid.ageBand, category, urgency, description: desc.trim(), excerpt });
    setBusy(false); setDesc(''); onDone();
  }
  return (
    <Modal open={open} onClose={onClose} className="max-w-lg" labelledBy="concern-title">
      <div className="p-7 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-error text-white flex items-center justify-center"><Icon name="report" /></span>
            <div><h2 id="concern-title" className="font-headline text-headline-md">Raise a safeguarding concern</h2><p className="font-body text-body-sm text-on-surface-variant">Kid alias: {kid.alias} ({AGE_BANDS[kid.ageBand]})</p></div>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Close"><Icon name="close" /></button>
        </div>
        <Field label="Category"><Select value={category} onChange={(e) => setCategory(e.target.value)}><option>Possible abuse</option><option>Risk of harm</option><option>Other</option></Select></Field>
        <div className="flex flex-col gap-1.5"><span className="font-label text-label-md">Urgency</span>
          <div className="grid grid-cols-3 gap-2">{['Urgent', 'Today', 'This week'].map((u) => <button key={u} type="button" onClick={() => setUrgency(u)} aria-pressed={urgency === u} className={cx('h-11 rounded-full font-label text-label-md border transition-colors', urgency === u ? 'bg-error border-error text-white' : 'bg-card-peach border-transparent')}>{u}</button>)}</div>
        </div>
        <Field label="What happened or what did the teen share?"><Textarea rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Write factual observations clearly…" /></Field>
        <Checkbox checked={link} onChange={setLink} className="bg-card-peach rounded-md px-4 py-3">Link recent chat excerpt</Checkbox>
        <Alert tone="peach" icon="lock">Goes only to your safeguarding lead</Alert>
        {err && <Alert tone="red" icon="error">{err}</Alert>}
        <div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant="danger" loading={busy} onClick={send}>Send concern</Button></div>
      </div>
    </Modal>
  );
}

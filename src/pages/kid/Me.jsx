import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useStaffList } from '../../lib/hooks';
import { setPrivateName, updateMember } from '../../lib/api';
import { pinStore } from '../../lib/crypto';
import { auth } from '../../lib/backend';
import { HELPLINES } from '../../lib/config';
import { AVATARS, AGE_BANDS, cx, randomAlias } from '../../lib/util';
import { Alert, Button, Card, EmojiAvatar, Field, Icon, Input, Modal, PasswordInput, StaffAvatar, Toggle, useToast } from '../../components/ui';
import { LangToggle } from '../../components/chrome';

function Row({ icon, title, sub, children, iconNode }) {
  return (
    <Card className="px-5 py-4 flex items-center gap-4">
      {iconNode || <span className="w-10 h-10 rounded-full bg-card-peach flex items-center justify-center shrink-0"><Icon name={icon} className="text-[20px]" /></span>}
      <div className="flex-1 min-w-0"><p className="font-headline text-title-lg">{title}</p>{sub && <p className="font-body text-body-sm text-on-surface-variant">{sub}</p>}</div>
      {children}
    </Card>
  );
}

export default function Me() {
  const s = useSession();
  const { member, orgId, org, user, privateName, t } = s;
  const nav = useNavigate();
  const staff = useStaffList(orgId);
  const counsellor = staff.find((x) => x.id === member.counsellorId);
  const [modal, setModal] = useState(null);
  const [toast, showToast] = useToast();
  const [notif, setNotif] = useState(localStorage.getItem('tc-notify') === '1');
  const hasPin = pinStore.has(user.uid);

  return (
    <div className="flex flex-col gap-6 animate-pop-in">
      <h1 className="font-headline text-headline-lg">{t('Me & settings')}</h1>
      <div className="grid grid-cols-12 gap-6 items-start">
        <Card className="col-span-12 lg:col-span-4 p-6 flex flex-col items-center text-center gap-3">
          <EmojiAvatar emoji={member.avatar} size="xl" className="ring-4 ring-card-peach" />
          <span className="px-3 py-0.5 rounded-full bg-card-peach font-label text-label-sm">Your alias</span>
          <p className="font-headline text-headline-md -mt-1">{member.alias}</p>
          <p className="font-body text-body-sm text-on-surface-variant -mt-2">Shown in circles &amp; chats · {AGE_BANDS[member.ageBand]}</p>
          <div className="w-full bg-card-peach rounded-md p-4 text-left">
            <p className="flex items-center justify-between font-label text-label-sm text-on-surface-variant"><span className="flex items-center gap-1"><Icon name="lock" className="text-[16px]" />Private name</span>Only you can see this</p>
            <p className="font-headline text-title-lg mt-1">{privateName || <span className="text-on-surface-variant font-body text-body-sm">Locked — tap “Edit private name” to unlock</span>}</p>
          </div>
          <Button className="w-full" onClick={() => setModal('alias')}>Edit alias &amp; avatar</Button>
          <Button className="w-full" variant="soft" onClick={() => setModal('name')}>Edit private name</Button>
        </Card>
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">
          <Row icon="translate" title={t('Language')} sub="App text and counsellor preference"><LangToggle /></Row>
          <Row icon="dialpad" title="Quick unlock PIN" sub={hasPin ? 'On · asked when you open TruCare in a new session' : '4-digit PIN for returning on a shared device'}>
            <div className="flex gap-2">
              {hasPin && <Button size="sm" variant="ghost" onClick={() => { pinStore.clear(user.uid); showToast('PIN removed'); setModal(null); }}>Remove</Button>}
              <Button size="sm" variant="secondary" onClick={() => setModal('pin')}>{hasPin ? 'Change PIN' : 'Set PIN'}</Button>
            </div>
          </Row>
          <Row icon="notifications" title="Notifications" sub="Gentle alerts while TruCare is open — never show message text">
            <Toggle checked={notif} label="Notifications" onChange={async (v) => {
              if (v && 'Notification' in window && Notification.permission !== 'granted') { const p = await Notification.requestPermission(); if (p !== 'granted') { showToast('Notifications are blocked in your browser'); return; } }
              localStorage.setItem('tc-notify', v ? '1' : '0'); setNotif(v);
            }} />
          </Row>
          <Row iconNode={<StaffAvatar person={counsellor || { name: '?' }} size="md" />} title="My counsellor" sub={counsellor ? `${counsellor.name} · ${org?.name || ''}` : 'Not assigned yet'}>
            <Button size="sm" variant="secondary" to="/app/talk">Open chat</Button>
          </Row>
          <Row icon="shield" title="Privacy & my data" sub="Your chats are private and never shared with parents"><Button size="sm" variant="secondary" onClick={() => setModal('privacy')}>View details</Button></Row>
          <div className="grid sm:grid-cols-2 gap-4">
            <Row icon="info" title="About TruCare" sub={`${org?.name || 'Your NGO'} youth programme · v1.0`} />
            <Row icon="logout" title={t('Log out')} sub="Lock this device safely"><Button size="sm" variant="secondary" onClick={() => s.signOut().then(() => nav('/'))}>{t('Log out')}</Button></Row>
          </div>
        </div>
      </div>
      <section className="bg-card-peach rounded-lg px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-3 font-headline text-title-lg"><span className="w-9 h-9 rounded-full bg-error text-white flex items-center justify-center"><Icon name="call" className="text-[18px]" /></span>{t('Free 24/7 helplines')}</p>
        <div className="flex flex-wrap gap-2">{HELPLINES.map((h) => <a key={h.id} href={`tel:${h.number}`} className="px-4 py-2 rounded-full bg-surface-container-low font-label text-label-md hover:-translate-y-0.5 transition-transform">{h.name} {h.number}</a>)}</div>
      </section>

      <AliasModal open={modal === 'alias'} onClose={() => setModal(null)} member={member} onSave={async (p) => { await updateMember(orgId, user.uid, p); setModal(null); showToast('Saved'); }} />
      <NameModal open={modal === 'name'} onClose={() => setModal(null)} current={privateName} onSave={async (name, pw) => {
        const check = await auth.signIn(user.email, pw).then(() => true).catch(() => false);
        if (!check) throw new Error('That password isn’t right.');
        await setPrivateName(orgId, user.uid, name, pw); s.setPrivateName(name.trim());
        if (pinStore.has(user.uid)) showToast('Name saved. Set your PIN again so it unlocks the new name.'); else showToast('Name saved');
        setModal(null);
      }} />
      <PinModal open={modal === 'pin'} onClose={() => setModal(null)} onSave={async (pin) => { await pinStore.set(user.uid, pin, privateName); s.unlock(privateName); setModal(null); showToast('PIN saved'); }} />
      <Modal open={modal === 'privacy'} onClose={() => setModal(null)} className="max-w-lg">
        <div className="p-7 flex flex-col gap-3 font-body text-body-md text-on-surface-variant">
          <h2 className="font-headline text-headline-md text-on-surface">Privacy &amp; your data</h2>
          <p>• Your <strong>real name is encrypted</strong> with your password. Counsellors, the NGO and TruCare can’t read it.</p>
          <p>• Your <strong>chats are private</strong>. Parents never see them. If a counsellor is worried you might be unsafe, they may involve the NGO’s safeguarding lead to keep you safe.</p>
          <p>• Circles are <strong>never recorded</strong>, and there are no private messages between teens.</p>
          <p>• We store your birthday, email, guardian’s phone, language, alias and avatar. Your guardian can download or delete this any time.</p>
          <Button className="self-end mt-2" onClick={() => setModal(null)}>Got it</Button>
        </div>
      </Modal>
      {toast}
    </div>
  );
}

function AliasModal({ open, onClose, member, onSave }) {
  const [alias, setAlias] = useState(member.alias);
  const [avatar, setAvatar] = useState(member.avatar);
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={onClose} className="max-w-md">
      <div className="p-7 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md">Alias &amp; avatar</h2>
        <div className="flex items-center justify-between rounded-md border border-outline-variant bg-surface px-4 py-3">
          <div><p className="font-label text-label-sm text-on-surface-variant">Your circle alias</p><p className="font-headline text-title-lg">{alias}</p></div>
          <Button size="sm" variant="soft" icon="shuffle" onClick={() => setAlias(randomAlias())}>Shuffle</Button>
        </div>
        <div className="grid grid-cols-8 gap-2">{AVATARS.map((a) => <button key={a} type="button" onClick={() => setAvatar(a)} aria-pressed={avatar === a} className={cx('aspect-square rounded-md text-2xl border-2', avatar === a ? 'border-primary bg-card-peach' : 'border-outline-variant')}>{a}</button>)}</div>
        <p className="font-body text-label-sm text-on-surface-variant">Aliases are picked from friendly words so no one can use them to identify you.</p>
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={async () => { setBusy(true); await onSave({ alias, avatar }); setBusy(false); }}>Save</Button></div>
      </div>
    </Modal>
  );
}

function NameModal({ open, onClose, current, onSave }) {
  const [name, setName] = useState(current || '');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={onClose} className="max-w-md">
      <form className="p-7 flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); setErr(''); setBusy(true); try { await onSave(name, pw); setPw(''); } catch (ex) { setErr(ex.message); } setBusy(false); }}>
        <h2 className="font-headline text-headline-md">Private name</h2>
        <Field label="Your name"><Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} /></Field>
        <Field label="Your password" hint="Needed to lock your name so only you can read it."><PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} required /></Field>
        {err && <Alert tone="red" icon="error">{err}</Alert>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" loading={busy}>Save</Button></div>
      </form>
    </Modal>
  );
}

function PinModal({ open, onClose, onSave }) {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [err, setErr] = useState('');
  return (
    <Modal open={open} onClose={onClose} className="max-w-sm">
      <form className="p-7 flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); if (!/^\d{4}$/.test(a)) { setErr('Use exactly 4 digits.'); return; } if (a !== b) { setErr('PINs don’t match.'); return; } await onSave(a); setA(''); setB(''); }}>
        <h2 className="font-headline text-headline-md">Quick unlock PIN</h2>
        <p className="font-body text-body-sm text-on-surface-variant">You’ll be asked for this PIN when TruCare opens in a new session on this device. It’s stored only on this device.</p>
        <Field label="New PIN"><Input inputMode="numeric" maxLength={4} value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ''))} className="font-mono tracking-[0.5em]" /></Field>
        <Field label="Confirm PIN"><Input inputMode="numeric" maxLength={4} value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ''))} className="font-mono tracking-[0.5em]" /></Field>
        {err && <Alert tone="red" icon="error">{err}</Alert>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Save PIN</Button></div>
      </form>
    </Modal>
  );
}

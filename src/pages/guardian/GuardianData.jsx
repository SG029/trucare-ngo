import { useState } from 'react';
import { guardian } from '../../lib/guardian';
import { IS_DEMO } from '../../lib/config';
import { Alert, Button, Checkbox, Icon, Input } from '../../components/ui';
import { GuardianShell, OtpBoxes } from './Consent';
import { cx, downloadFile } from '../../lib/util';

export default function GuardianData() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(null);
  const [session, setSession] = useState(null);
  const [kids, setKids] = useState([]);
  const [kid, setKid] = useState(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [status, setStatus] = useState(null);

  const digits = phone.replace(/\D/g, '');
  async function send() {
    setErr(''); if (digits.length !== 10) { setErr('Enter the 10-digit mobile number you gave your child.'); return; }
    setBusy('send');
    try { const r = await guardian.sendGuardianOtp(digits); setSent(r); } catch (e) { setErr(e.message); }
    setBusy('');
  }
  async function verify() {
    setErr(''); setBusy('verify');
    try { const r = await guardian.verifyGuardianOtp(digits, otp); setSession(r.session); setKids(r.kids); setKid(r.kids[0] || null); if (!r.kids.length) setErr('We couldn’t find a child linked to this number.'); } catch (e) { setErr(e.message); }
    setBusy('');
  }
  async function request(type) {
    setErr(''); setBusy(type);
    try {
      const r = await guardian.dataRequest(session, kid, type);
      if (r.file) downloadFile(`trucare-${kid.alias.replace(/\s/g, '-').toLowerCase()}-data.json`, JSON.stringify(r.file, null, 2), 'application/json');
      setStatus({ type, ref: `TC-${String(r.id).slice(-4).toUpperCase()}` });
    } catch (e) { setErr(e.message); }
    setBusy('');
  }

  return (
    <GuardianShell>
      <span className="self-start px-3 py-1 rounded-full bg-tertiary-container font-label text-label-sm">Parent / guardian controls</span>
      <h1 className="font-headline text-headline-lg">Your child’s data</h1>
      <p className="font-body text-body-md text-on-surface-variant -mt-2">Verify your phone number to download account details or delete your child’s TruCare account and data.</p>

      <section className="bg-surface-container-low rounded-lg border border-outline-variant shadow-soft p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-3 font-headline text-title-lg"><span className="w-9 h-9 rounded-full bg-card-peach flex items-center justify-center"><Icon name="verified_user" className="text-[20px]" /></span>Phone OTP verification</h2>
          {session && <span className="px-3 py-1 rounded-full bg-tertiary-container font-label text-label-sm">Verified ✓</span>}
        </div>
        {!session && (
          <>
            <div className="flex gap-2">
              <span className="h-[46px] px-4 rounded-md bg-card-peach font-label text-label-lg flex items-center">+91</span>
              <Input type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, '').slice(0, 11))} placeholder="98765 43210" className="font-mono" />
              <Button variant={sent ? 'secondary' : 'primary'} onClick={send} loading={busy === 'send'}>{sent ? 'Resend OTP' : 'Send OTP'}</Button>
            </div>
            {IS_DEMO && !sent && <p className="font-body text-label-sm text-on-surface-variant">Demo: try the number <button type="button" className="font-mono text-primary underline" onClick={() => setPhone('98765 43410')}>98765 43410</button> (Riya’s mother).</p>}
            {sent && (
              <>
                {sent.demo && <Alert tone="marigold" icon="sms">Demo SMS code: <strong className="font-mono">{sent.demo.otp}</strong></Alert>}
                <OtpBoxes value={otp} onChange={setOtp} />
                <Button className="self-start" onClick={verify} loading={busy === 'verify'} disabled={otp.length !== 6}>Verify</Button>
              </>
            )}
          </>
        )}
        {session && kids.length > 1 && (
          <div className="flex flex-wrap gap-2">{kids.map((k) => <button key={k.kidUid} type="button" onClick={() => setKid(k)} className={cx('px-4 py-2 rounded-full font-label text-label-md border', kid?.kidUid === k.kidUid ? 'bg-primary border-primary' : 'border-outline')}>{k.alias} · {k.ngoName}</button>)}</div>
        )}
        {session && kid && <p className="font-body text-body-sm text-on-surface-variant">Managing <strong>{kid.alias}</strong> at {kid.ngoName}.</p>}
      </section>

      {err && <Alert tone="red" icon="error">{err}</Alert>}

      <div className={cx('grid md:grid-cols-2 gap-4', !(session && kid) && 'opacity-50 pointer-events-none')} aria-disabled={!(session && kid)}>
        <section className="bg-surface-container-low rounded-lg border border-outline-variant shadow-soft p-6 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center"><Icon name="download" /></span>
          <h2 className="font-headline text-title-lg">Download data</h2>
          <p className="font-body text-body-sm text-on-surface-variant flex-1">Get a copy of stored profile details (birthday, NGO programme, consent date). Chats are never included.</p>
          <Button onClick={() => request('export')} loading={busy === 'export'}>Request download</Button>
        </section>
        <section className="bg-card-peach rounded-lg p-6 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-full bg-error text-white flex items-center justify-center"><Icon name="delete" /></span>
          <h2 className="font-headline text-title-lg">Delete account &amp; data</h2>
          <p className="font-body text-body-sm text-on-surface-variant">Permanently remove your child’s account and all stored records within 48 hours.</p>
          <Checkbox checked={confirmDel} onChange={setConfirmDel}>I confirm I want to delete this account</Checkbox>
          <Button variant="danger" disabled={!confirmDel} onClick={() => request('delete')} loading={busy === 'delete'}>Delete account</Button>
        </section>
      </div>

      {status && (
        <section className="bg-surface-container-low rounded-lg border border-outline-variant shadow-soft p-6 flex flex-col gap-4 animate-pop-in">
          <div className="flex items-center justify-between"><h2 className="font-headline text-title-lg">Request status</h2><span className="font-label text-label-sm text-on-surface-variant">Ref #{status.ref}</span></div>
          <div className="grid sm:grid-cols-3 gap-2">
            {(status.type === 'export'
              ? [['check', '1. Submitted', true], ['check', '2. File prepared', true], ['download_done', '3. Downloaded', true]]
              : [['check', '1. Submitted', true], ['hourglass_top', '2. NGO reviewing', false], ['mail', '3. Deleted within 48h', false]]
            ).map(([i, l, ok]) => (
              <span key={l} className={cx('flex items-center gap-2 rounded-md px-3 py-2.5 font-label text-label-md', ok ? 'bg-tertiary-container' : 'bg-secondary-container')}><Icon name={i} className="text-[18px]" />{l}</span>
            ))}
          </div>
        </section>
      )}
    </GuardianShell>
  );
}

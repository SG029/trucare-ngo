import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { guardian } from '../../lib/guardian';
import { Alert, Button, Icon, Logo, Spinner } from '../../components/ui';
import { DemoRibbon, LangToggle } from '../../components/chrome';
import { cx } from '../../lib/util';

export function GuardianShell({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <DemoRibbon />
      <header className="h-16 px-6 lg:px-8 flex items-center justify-between border-b border-outline-variant bg-surface/90 backdrop-blur"><Logo /><LangToggle /></header>
      <main className="flex-1 w-full max-w-[760px] mx-auto px-6 py-10 flex flex-col gap-5">{children}</main>
    </div>
  );
}

export function OtpBoxes({ value, onChange, length = 6 }) {
  const refs = useRef([]);
  return (
    <div className="flex gap-2.5">
      {[...Array(length)].map((_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" maxLength={1} aria-label={`Digit ${i + 1}`} value={value[i] || ''}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); const arr = value.split(''); arr[i] = d; const v = arr.join('').slice(0, length); onChange(v); if (d && i < length - 1) refs.current[i + 1]?.focus(); }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus(); }}
          onPaste={(e) => { const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length); if (t) { e.preventDefault(); onChange(t); } }}
          className="w-12 h-14 rounded-md bg-surface border border-outline text-center font-mono text-[22px] font-bold focus:outline-none focus:ring-2 focus:ring-primary" />
      ))}
    </div>
  );
}

export default function Consent() {
  const { token } = useParams();
  const [info, setInfo] = useState(null);
  const [err, setErr] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => { guardian.consentInfo(token).then(setInfo).catch((e) => setErr(e.message)); }, [token]);

  async function decide(decision) {
    setErr('');
    if (otp.length !== 6) { setErr('Please enter the 6-digit code from the SMS.'); return; }
    setBusy(decision);
    try { const r = await guardian.decide(token, otp, decision); setDone(r.status); } catch (e) { setErr(e.message); }
    setBusy('');
  }

  if (!info && !err) return <GuardianShell><div className="flex justify-center py-20 text-primary"><Spinner /></div></GuardianShell>;
  if (done) {
    return (
      <GuardianShell>
        <div className="bg-surface-container-low rounded-lg border border-outline-variant shadow-soft p-10 text-center flex flex-col items-center gap-4">
          <span className={cx('w-16 h-16 rounded-full flex items-center justify-center', done === 'approved' ? 'bg-tertiary-container' : 'bg-card-peach')}><Icon name={done === 'approved' ? 'check' : 'info'} className="text-4xl" /></span>
          <h1 className="font-headline text-headline-lg">{done === 'approved' ? 'Thank you! Your child can now use TruCare.' : 'Got it. Your child won’t be able to join for now.'}</h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">{done === 'approved' ? 'You can withdraw consent, download, or delete your child’s data at any time.' : 'If you change your mind, your child can send a new request, or you can talk to the NGO coordinator.'}</p>
          <Button to="/guardian" variant="secondary" icon="manage_accounts">Manage your child’s data</Button>
        </div>
      </GuardianShell>
    );
  }
  if (!info) return <GuardianShell><Alert tone="red" icon="link_off">{err}</Alert></GuardianShell>;

  const cards = [
    ['sunny', 'What TruCare is', `A free, safe mental-health support space run with ${info.ngoName} where teens can chat with verified counsellors or join moderated group circles.`, 'bg-surface-container-low border border-outline-variant'],
    ['inventory_2', 'What we store', 'Birthday (for age-matched circles), email, your phone number, and language. Your child’s real name is encrypted and never shown to others.', 'bg-surface-container-low border border-outline-variant'],
    ['visibility_off', 'What you’ll never see', 'Private chats with counsellors and group circle messages. Keeping conversations confidential helps teens reach out honestly.', 'bg-card-peach'],
    ['verified_user', 'Safety', 'Verified counsellors only · No private messages between kids · Circles are never recorded · The NGO’s safeguarding lead steps in if a child is at risk.', 'bg-tertiary-container'],
  ];
  return (
    <GuardianShell>
      <span className="self-start px-3 py-1 rounded-full bg-secondary-container font-label text-label-sm">Parent / guardian approval</span>
      <h1 className="font-headline text-headline-lg">Your child (“{info.alias}”) wants to join TruCare through {info.ngoName}</h1>
      <p className="font-body text-body-md text-on-surface-variant -mt-2">Please review what TruCare is and how we keep your child safe before deciding.</p>
      {cards.map(([icon, title, body, cls]) => (
        <section key={title} className={cx('rounded-lg p-5 flex gap-4', cls)}>
          <span className="w-10 h-10 rounded-full bg-surface flex items-center justify-center shrink-0"><Icon name={icon} /></span>
          <div><h2 className="font-headline text-title-lg">{title}</h2><p className="font-body text-body-sm text-on-surface-variant mt-1">{body}</p></div>
        </section>
      ))}
      <section className="bg-surface-container-low rounded-lg border border-outline-variant shadow-soft p-6 flex flex-col gap-4">
        <div><h2 className="font-headline text-title-lg">Enter the 6-digit SMS code</h2><p className="font-body text-body-sm text-on-surface-variant">It was sent with this link, to confirm your decision.</p></div>
        <OtpBoxes value={otp} onChange={setOtp} />
        {err && <Alert tone="red" icon="error">{err}</Alert>}
        <div className="flex gap-3">
          <Button size="lg" onClick={() => decide('approve')} loading={busy === 'approve'} disabled={!!busy}>I agree</Button>
          <Button size="lg" variant="secondary" onClick={() => decide('decline')} loading={busy === 'decline'} disabled={!!busy}>I don’t agree</Button>
        </div>
      </section>
    </GuardianShell>
  );
}

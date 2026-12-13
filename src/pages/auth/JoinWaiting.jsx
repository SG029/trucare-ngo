import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { auth } from '../../lib/backend';
import { guardian } from '../../lib/guardian';
import { HELPLINES, IS_DEMO } from '../../lib/config';
import { Alert, Button, FullLoader, Icon, SunSteps } from '../../components/ui';
import { FormCard, SplitLayout } from '../../components/chrome';
import { cx } from '../../lib/util';

export default function JoinWaiting() {
  const s = useSession();
  const nav = useNavigate();
  const [verified, setVerified] = useState(s.user?.emailVerified);
  const [demo, setDemo] = useState(() => { try { return JSON.parse(sessionStorage.getItem('tc-demo-consent')); } catch { return null; } });
  const [msg, setMsg] = useState(() => sessionStorage.getItem('tc-consent-error') || '');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    if (!s.user) return undefined;
    setVerified(s.user.emailVerified);
    const iv = setInterval(async () => { const u = await auth.refresh(); if (u?.emailVerified) { setVerified(true); clearInterval(iv); } }, 8000);
    return () => clearInterval(iv);
  }, [s.user]);

  if (s.loading) return <FullLoader />;
  if (!s.user || !s.member) return <Navigate to="/login" replace />;
  if (s.member.role !== 'kid') return <Navigate to="/" replace />;
  const status = s.member.consentStatus;

  async function resendSms() {
    setBusy('sms'); setMsg('');
    try { const r = await guardian.startConsent({ orgId: s.orgId, uid: s.user.uid, alias: s.member.alias }); if (r.demo) { setDemo(r.demo); sessionStorage.setItem('tc-demo-consent', JSON.stringify(r.demo)); } setMsg('We sent a new SMS to your guardian.'); } catch (e) { setMsg(e.message); }
    setBusy('');
  }
  async function resendEmail() {
    setBusy('mail'); setMsg('');
    try { await auth.resendVerification(); setMsg('Verification email sent. Check your inbox (and spam).'); } catch (e) { setMsg(e.message); }
    setBusy('');
  }

  return (
    <SplitLayout img="/img/teen-cushion.webp" tagline={status === 'approved' ? 'You’re in. Welcome!' : 'Almost ready to step inside!'} badge={status === 'approved' ? 'check' : undefined}>
      <FormCard>
        <SunSteps step={6} />
        <h1 className="font-headline text-headline-lg">{status === 'approved' ? 'You’re all set!' : s.t('Almost there!')}</h1>
        <div className="flex flex-col gap-3">
          <Row ok={verified} label={verified ? 'Email verified' : 'Verify your email'} action={!verified && <button type="button" onClick={resendEmail} disabled={busy === 'mail'} className="font-label text-label-md underline underline-offset-4">Resend email</button>} />
          <Row ok={status === 'approved'} pending={status === 'pending'} bad={status === 'declined'}
            label={status === 'approved' ? 'Your guardian said yes' : status === 'declined' ? 'Your guardian said no for now' : 'Waiting for your guardian’s OK'}
            action={status !== 'approved' && <button type="button" onClick={resendSms} disabled={busy === 'sms'} className="font-label text-label-md underline underline-offset-4">Resend SMS</button>} />
        </div>
        {msg && <Alert tone="sage" icon="info">{msg}</Alert>}
        {status === 'declined' && <Alert tone="marigold" icon="info">That’s okay. Talk to your NGO field worker if you’d like help explaining TruCare at home. The helplines below are always free.</Alert>}
        {status === 'approved'
          ? <Button size="lg" icon="arrow_forward" onClick={() => nav('/app', { replace: true })}>Step inside</Button>
          : !verified && !IS_DEMO && <p className="font-body text-label-sm text-on-surface-variant">Tip: you can verify your email any time — your guardian’s OK is what opens TruCare.</p>}
        <button type="button" onClick={() => s.signOut().then(() => nav('/'))} className="self-center font-label text-label-md text-on-surface-variant hover:text-primary">Log out</button>
      </FormCard>

      {demo && status !== 'approved' && (
        <div className="bg-secondary-container rounded-lg p-5 flex flex-col gap-2">
          <p className="font-label text-label-lg flex items-center gap-2"><Icon name="sms" />{IS_DEMO ? 'Demo' : 'Testing mode'}: the SMS your guardian would get</p>
          <p className="font-body text-body-sm">“TruCare: your child wants to join their NGO programme. Open the link and enter code <strong className="font-mono">{demo.otp}</strong>.”</p>
          <a href={demo.link} target="_blank" rel="noreferrer" className="font-label text-label-md text-primary underline break-all">Open guardian page ↗</a>
        </div>
      )}

      <div className="bg-card-peach rounded-lg p-5 flex flex-col gap-3">
        <p className="font-headline text-title-lg">{s.t('Need to talk right now?')}</p>
        <div className="grid grid-cols-3 gap-2">
          {HELPLINES.map((h) => (
            <a key={h.id} href={`tel:${h.number}`} className="bg-surface-container-low rounded-md py-3 flex flex-col items-center hover:-translate-y-0.5 transition-transform">
              <span className="font-label text-label-sm text-on-surface-variant">{h.name}</span>
              <span className="font-mono text-[20px] font-bold">{h.number}</span>
            </a>
          ))}
        </div>
      </div>
    </SplitLayout>
  );
}

function Row({ ok, pending, bad, label, action }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface px-4 py-3">
      <span className="flex items-center gap-3 font-label text-label-lg">
        <span className={cx('w-7 h-7 rounded-full flex items-center justify-center', ok ? 'bg-on-tertiary text-white' : bad ? 'bg-error text-white' : 'bg-secondary-container')}>
          {ok ? <Icon name="check" className="text-[18px]" /> : bad ? <Icon name="close" className="text-[18px]" /> : <span className={cx('w-3 h-3 rounded-full bg-secondary', pending !== false && 'animate-soft-pulse')} />}
        </span>
        {label}
      </span>
      {action}
    </div>
  );
}
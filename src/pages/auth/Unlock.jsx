import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useSession, homeFor } from '../../lib/session';
import { pinStore } from '../../lib/crypto';
import { cx } from '../../lib/util';
import { EmojiAvatar, FullLoader, Icon } from '../../components/ui';
import { FormCard, SplitLayout } from '../../components/chrome';

export default function Unlock() {
  const s = useSession();
  const nav = useNavigate();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (pin.length !== 4 || !s.user) return;
    setBusy(true);
    pinStore.unlock(s.user.uid, pin).then((r) => {
      setBusy(false);
      if (r.ok) { s.unlock(r.name); nav(homeFor(s.member), { replace: true }); } else { setErr(true); setTimeout(() => { setPin(''); setErr(false); }, 600); }
    });
  }, [pin]); // eslint-disable-line

  useEffect(() => {
    const k = (e) => { if (/^\d$/.test(e.key)) setPin((p) => (p.length < 4 ? p + e.key : p)); if (e.key === 'Backspace') setPin((p) => p.slice(0, -1)); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);

  if (s.loading) return <FullLoader />;
  if (!s.user || !s.member) return <Navigate to="/login" replace />;
  if (!s.locked) return <Navigate to={homeFor(s.member)} replace />;

  return (
    <SplitLayout img="/img/teen-waving.webp" tagline="Quickly lock or unlock on a shared computer.">
      <FormCard className="items-center text-center">
        <EmojiAvatar emoji={s.member.avatar} size="xl" />
        <h1 className="font-headline text-headline-lg">Hi, {s.member.alias.split(' ')[0]}!</h1>
        <p className="font-body text-body-sm text-on-surface-variant -mt-3">Enter your 4-digit PIN</p>
        <div className={cx('flex gap-3', err && 'animate-[pop-in_.3s]')} aria-live="polite">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cx('w-12 h-12 rounded-md border-2 flex items-center justify-center', err ? 'border-error bg-[#FDE4E4]' : i < pin.length ? 'border-primary bg-card-peach' : 'border-outline-variant bg-surface')}>
              {i < pin.length && <span className="w-3 h-3 rounded-full bg-on-surface" />}
            </span>
          ))}
        </div>
        {err && <p className="font-label text-label-md text-error -mt-2">That PIN didn’t match</p>}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[260px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k) => k === '' ? <span key="e" /> : (
            <button key={k} type="button" disabled={busy} onClick={() => setPin((p) => (k === 'del' ? p.slice(0, -1) : p.length < 4 ? p + k : p))}
              className={cx('h-14 rounded-md font-headline text-title-lg transition-colors', k === 'del' ? 'bg-card-peach' : 'bg-surface border border-outline-variant hover:bg-surface-container')} aria-label={k === 'del' ? 'Delete' : k}>
              {k === 'del' ? <Icon name="backspace" /> : k}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => s.signOut().then(() => nav('/login'))} className="font-label text-label-md underline underline-offset-4">Use password instead</button>
      </FormCard>
    </SplitLayout>
  );
}

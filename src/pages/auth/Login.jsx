import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../../lib/backend';
import { getMember, getUserIndex, setPrivateName, unlockPrivateName } from '../../lib/api';
import { homeFor, useSession } from '../../lib/session';
import { friendlyAuthError } from '../../lib/util';
import { IS_DEMO, DEMO_ACCOUNTS, DEMO_PASSWORD } from '../../lib/config';
import { Alert, Button, Field, Icon, Input, PasswordInput } from '../../components/ui';
import { FormCard, SplitLayout } from '../../components/chrome';

export default function Login() {
  const nav = useNavigate();
  const loc = useLocation();
  const { t, setPrivateName: setName, unlock } = useSession();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [rename, setRename] = useState(null); // {orgId, uid, member}
  const [newName, setNewName] = useState('');

  async function finish(member, orgId, uid) {
    const dest = loc.state?.from && member.role === 'kid' && loc.state.from.startsWith('/app') ? loc.state.from : homeFor(member);
    unlock();
    nav(dest, { replace: true });
    void orgId; void uid;
  }

  async function submit(e, override) {
    e?.preventDefault();
    const em = override?.email || email; const p = override?.pw || pw;
    setErr(''); setBusy(true);
    try {
      const u = await auth.signIn(em, p);
      const idx = await getUserIndex(u.uid);
      if (!idx) throw new Error('This account isn’t linked to an NGO yet.');
      const member = await getMember(idx.orgId, u.uid);
      if (!member) throw new Error('Your account was not found. It may have been removed.');
      if (member.role === 'kid') {
        const r = await unlockPrivateName(idx.orgId, u.uid, p);
        if (r.name) setName(r.name);
        if (r.needsReset) { setRename({ orgId: idx.orgId, uid: u.uid, member, pw: p }); setBusy(false); return; }
      }
      await finish(member, idx.orgId, u.uid);
    } catch (ex) { setErr(friendlyAuthError(ex)); }
    setBusy(false);
  }

  async function saveRename(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusy(true);
    await setPrivateName(rename.orgId, rename.uid, newName, rename.pw);
    setName(newName.trim());
    await finish(rename.member, rename.orgId, rename.uid);
  }

  if (rename) {
    return (
      <SplitLayout img="/img/envelope.webp" tagline="Welcome back in.">
        <FormCard>
          <h1 className="font-headline text-headline-lg">Type your name again</h1>
          <p className="font-body text-body-sm text-on-surface-variant">Because your password was reset, your old private name can’t be unlocked. It’s locked with your password so only you can read it.</p>
          <form onSubmit={saveRename} className="flex flex-col gap-4">
            <Field label="Your name" right={<span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1"><Icon name="lock" className="text-base text-primary" />Only you can see this</span>}>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Your real name" autoFocus maxLength={40} />
            </Field>
            <Button type="submit" size="lg" loading={busy}>Save and continue</Button>
          </form>
        </FormCard>
      </SplitLayout>
    );
  }

  return (
    <SplitLayout img="/img/teen-waving.webp" tagline="Good to see you again.">
      <FormCard>
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">{t('Welcome back')}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">Log in to message your counsellor or join a circle.</p>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Email"><Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          <Field label="Password"><PasswordInput autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Enter your password" /></Field>
          <Link to="/forgot" className="self-end font-label text-label-md text-on-surface underline underline-offset-4 hover:text-primary">Forgot password?</Link>
          {err && <Alert tone="red" icon="error">{err}</Alert>}
          <Button type="submit" size="lg" loading={busy}>{t('Log in')}</Button>
        </form>
        <div className="border-t border-outline-variant pt-4 flex flex-col items-center gap-2 font-label text-label-md">
          <Link to="/join" className="hover:text-primary">New here? Join with my NGO code</Link>
          <Link to="/staff/signup" className="text-on-surface-variant hover:text-primary">NGO counsellor? Create a staff profile</Link>
        </div>
      </FormCard>
      {IS_DEMO && (
        <div className="bg-secondary-container rounded-lg p-5 flex flex-col gap-3">
          <p className="font-label text-label-lg text-on-secondary-container flex items-center gap-2"><Icon name="science" />Try a demo account <span className="font-body font-normal text-label-sm">(password {DEMO_PASSWORD})</span></p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.email} type="button" disabled={busy} onClick={() => { setEmail(a.email); setPw(DEMO_PASSWORD); submit(null, { email: a.email, pw: DEMO_PASSWORD }); }}
                className="flex items-center gap-2 text-left bg-surface-container-low rounded-md px-3 py-2.5 hover:-translate-y-0.5 transition-transform">
                <Icon name={a.icon} className="text-primary" />
                <span className="flex flex-col leading-tight"><span className="font-label text-label-md">{a.label}</span><span className="font-body text-label-sm text-on-surface-variant">{a.who}</span></span>
              </button>
            ))}
          </div>
        </div>
      )}
    </SplitLayout>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../../lib/backend';
import { friendlyAuthError } from '../../lib/util';
import { IS_DEMO } from '../../lib/config';
import { Alert, Button, Field, Icon, Input } from '../../components/ui';
import { FormCard, SplitLayout } from '../../components/chrome';

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await auth.sendReset(email.trim()); setSent(true); } catch (ex) {
      // Don't reveal whether an account exists
      if (String(ex.code).includes('user-not-found')) setSent(true); else setErr(friendlyAuthError(ex));
    }
    setBusy(false);
  }
  return (
    <SplitLayout img="/img/envelope.webp" tagline="We’ll help you get back in safely.">
      <FormCard>
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">We’ll send a reset link to your email</h1>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Enter the email you used when joining TruCare.</p>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Email"><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          {err && <Alert tone="red" icon="error">{err}</Alert>}
          <Button type="submit" size="lg" loading={busy}>Send link</Button>
        </form>
        <Alert tone="peach" icon="lock">After a reset you’ll need to type your private name again — only you can unlock it.</Alert>
        <Link to="/login" className="self-center font-label text-label-md hover:text-primary">Back to log in</Link>
      </FormCard>
      {sent && (
        <div className="bg-tertiary-container rounded-lg p-4 flex items-center gap-3 animate-pop-in">
          <span className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center"><Icon name="mail" /></span>
          <div>
            <p className="font-headline text-title-lg text-on-tertiary-container">Check your inbox</p>
            <p className="font-body text-body-sm text-on-tertiary-container/80">{IS_DEMO ? 'Demo mode: no email is actually sent.' : 'If an account exists, your reset link arrives in under a minute.'}</p>
          </div>
        </div>
      )}
    </SplitLayout>
  );
}

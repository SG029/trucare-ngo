import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listOrgs, signUpCounsellor } from '../../lib/api';
import { cx, friendlyAuthError } from '../../lib/util';
import { Alert, Button, Field, Icon, Input, Logo, PasswordInput, Select } from '../../components/ui';
import { DemoRibbon } from '../../components/chrome';
import { useSession } from '../../lib/session';

const LANGS = ['English', 'Hindi', 'Marathi', 'Bengali', 'Tamil', 'Urdu', 'Malayalam'];

export function StaffSplit({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <DemoRibbon />
      <div className="flex-1 grid lg:grid-cols-2">
        <aside className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-[#FFB4A0] via-[#FFC9A8] to-[#FFD27A]">
          <Logo sub="Counsellor" />
          <div className="flex flex-col items-center gap-8">
            <img src="/img/counsellor-ananya.webp" alt="" className="w-72 h-72 object-cover rounded-lg shadow-lift border-8 border-surface-container-low/70" />
            <p className="font-headline text-headline-lg text-center max-w-sm">A safe space for teens starts with trusted counsellors.</p>
          </div>
          <p className="font-label text-label-md text-center text-on-surface/70">Verified NGO youth counsellors · English &amp; regional languages</p>
        </aside>
        <main className="flex items-center justify-center p-6 py-10 bg-surface"><div className="w-full max-w-[480px] flex flex-col gap-4">{children}</div></main>
      </div>
    </div>
  );
}

export default function CounsellorSignup() {
  const nav = useNavigate();
  const { reload } = useSession();
  const [orgs, setOrgs] = useState([]);
  const [f, setF] = useState({ name: '', email: '', password: '', orgId: '', languages: ['English', 'Hindi'], credTitle: '', credInstitution: '', regNo: '', fileName: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { listOrgs().then((o) => { setOrgs(o); if (o[0]) setF((s) => ({ ...s, orgId: s.orgId || o[0].id })); }).catch(() => {}); }, []);
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setErr('');
    if (f.password.length < 8) { setErr('Password needs at least 8 characters.'); return; }
    if (!f.orgId) { setErr('Please choose your NGO.'); return; }
    setBusy(true);
    try { await signUpCounsellor(f); await reload(); nav('/staff/pending', { replace: true }); } catch (ex) { setErr(friendlyAuthError(ex)); }
    setBusy(false);
  }

  return (
    <StaffSplit>
      <form onSubmit={submit} className="bg-surface-container-low rounded-lg border border-outline-variant shadow-lift p-7 flex flex-col gap-4">
        <h1 className="font-headline text-headline-md">Create counsellor profile</h1>
        <Field label="Full name"><Input required value={f.name} onChange={up('name')} placeholder="Ananya Sharma" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Work email"><Input type="email" required value={f.email} onChange={up('email')} placeholder="you@ngo.org" /></Field>
          <Field label="Password"><PasswordInput required value={f.password} onChange={up('password')} placeholder="8+ characters" /></Field>
        </div>
        <Field label="NGO programme">
          <Select value={f.orgId} onChange={up('orgId')}>{orgs.length === 0 && <option value="">No NGOs found</option>}{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select>
        </Field>
        <div className="flex flex-col gap-1.5"><span className="font-label text-label-md">Languages</span>
          <div className="flex flex-wrap gap-2">{LANGS.map((l) => { const on = f.languages.includes(l); return <button key={l} type="button" onClick={() => setF({ ...f, languages: on ? f.languages.filter((x) => x !== l) : [...f.languages, l] })} className={cx('px-3 py-1.5 rounded-full font-label text-label-sm', on ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container')}>{l}{on && ' ✓'}</button>; })}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Qualification"><Input value={f.credTitle} onChange={up('credTitle')} placeholder="M.A. Counselling Psychology" /></Field>
          <Field label="Institution & year"><Input value={f.credInstitution} onChange={up('credInstitution')} placeholder="TISS Mumbai · 2021" /></Field>
        </div>
        <Field label="Registration / NGO ID (optional)"><Input value={f.regNo} onChange={up('regNo')} placeholder="RCI Reg: A04526-2022" /></Field>
        <label className="border-2 border-dashed border-outline rounded-md bg-card-peach/50 p-5 flex flex-col items-center gap-1 text-center cursor-pointer hover:bg-card-peach">
          <Icon name="upload_file" className="text-on-surface-variant" />
          <span className="font-label text-label-md">{f.fileName || 'Attach your counselling credential or NGO ID'}</span>
          <span className="font-body text-label-sm text-on-surface-variant">Your NGO admin will ask you to share the document with them directly. Only the file name is recorded here.</span>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => setF({ ...f, fileName: e.target.files?.[0]?.name || '' })} />
        </label>
        {err && <Alert tone="red" icon="error">{err}</Alert>}
        <Button type="submit" size="lg" loading={busy}>Submit for NGO review</Button>
        <Link to="/login" className="self-center font-label text-label-md hover:text-primary">Already approved? Log in</Link>
      </form>
      <div className="bg-card-peach rounded-lg p-4 flex items-center gap-4">
        <img src="/img/envelope.webp" alt="" className="w-14 h-14 rounded-md object-cover" />
        <div><p className="font-label text-label-sm text-on-surface-variant">After you submit</p><p className="font-headline text-title-lg">Your NGO admin will review your profile.</p></div>
      </div>
    </StaffSplit>
  );
}

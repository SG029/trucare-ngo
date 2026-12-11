import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { joinAsKid, validateInviteCode } from '../../lib/api';
import { useSession } from '../../lib/session';
import { AVATARS, AGE_BANDS, ageFromDob, bandForAge, cx, friendlyAuthError, randomAlias } from '../../lib/util';
import { IS_DEMO, DEMO_INVITE_CODE } from '../../lib/config';
import { Alert, Button, Field, Icon, Input, Modal, PasswordInput, Select, SunSteps } from '../../components/ui';
import { FormCard, SplitLayout } from '../../components/chrome';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TAGS = {
  1: ['/img/teen-waving.webp', 'A safe space with your NGO programme.'],
  2: ['/img/envelope.webp', 'Private, verified, and never shared.'],
  3: ['/img/sunrise.webp', 'Circles matched to your age.'],
  4: ['/img/teen-waving.webp', 'Your real name stays just yours.'],
  5: ['/img/teen-cushion.webp', 'Simple parent consent, zero snooping.'],
};

function CodeBoxes({ value, onChange }) {
  const refs = useRef([]);
  const chars = value.padEnd(6, ' ').split('').slice(0, 6);
  const set = (i, c) => {
    const arr = value.padEnd(6, ' ').split('');
    arr[i] = c || ' ';
    onChange(arr.join('').replace(/\s+$/, ''));
  };
  return (
    <div className="flex gap-2.5" onPaste={(e) => { const t = e.clipboardData.getData('text').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6); if (t) { e.preventDefault(); onChange(t); refs.current[Math.min(t.length, 5)]?.focus(); } }}>
      {chars.map((c, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} aria-label={`Code character ${i + 1}`} maxLength={1} inputMode="text" autoComplete="off"
          value={c.trim()} autoFocus={i === 0}
          onChange={(e) => { const v = e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase(); set(i, v); if (v && i < 5) refs.current[i + 1]?.focus(); }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !c.trim() && i > 0) refs.current[i - 1]?.focus(); }}
          className="w-12 h-14 rounded-md bg-surface border border-outline text-center font-mono text-[24px] font-bold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary uppercase" />
      ))}
    </div>
  );
}

export default function Join() {
  const nav = useNavigate();
  const { t, lang, setPrivateName, reload } = useSession();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [helpCode, setHelpCode] = useState(false);
  const [f, setF] = useState({
    code: '', codeInfo: null, email: '', password: '', confirm: '', day: '', month: '', year: '',
    name: '', alias: randomAlias(), avatar: AVATARS[0], phone: '', relation: 'Mother',
  });
  const up = (k) => (e) => setF((s) => ({ ...s, [k]: e?.target ? e.target.value : e }));
  const back = () => { setErr(''); setStep((s) => s - 1); };

  async function next(e) {
    e?.preventDefault(); setErr('');
    try {
      if (step === 1) {
        if (f.code.length !== 6) throw new Error('Codes have 6 letters or numbers.');
        setBusy(true);
        const info = await validateInviteCode(f.code);
        setF((s) => ({ ...s, codeInfo: info }));
      }
      if (step === 2) {
        if (!/^\S+@\S+\.\S+$/.test(f.email)) throw new Error('Please enter a valid email.');
        if (f.password.length < 8 || !/\d/.test(f.password)) throw new Error('Password needs 8+ characters and a number.');
        if (f.password !== f.confirm) throw new Error('The two passwords don’t match.');
      }
      if (step === 3) {
        if (!f.day || !f.month || !f.year) throw new Error('Please pick your full birthday.');
        const age = ageFromDob(dob());
        if (age < 12 || age > 18) throw new Error('TruCare is for teens aged 12 to 18. Please talk to your NGO field worker.');
      }
      if (step === 4) {
        if (!f.name.trim()) throw new Error('Please type your name — only you will see it.');
      }
      if (step === 5) {
        const d = f.phone.replace(/\D/g, '');
        if (d.length !== 10 || !/^[6-9]/.test(d)) throw new Error('Please enter a 10-digit Indian mobile number.');
        setBusy(true);
        const age = ageFromDob(dob());
        const res = await joinAsKid({
          code: f.codeInfo.code, orgId: f.codeInfo.orgId, centre: f.codeInfo.centre, email: f.email.trim(), password: f.password,
          dob: dob(), ageBand: bandForAge(age), name: f.name, alias: f.alias, avatar: f.avatar,
          guardianPhone: `+91${d}`, guardianRelation: f.relation, language: lang,
        });
        setPrivateName(f.name.trim());
        sessionStorage.setItem('tc-demo-consent', JSON.stringify(res.consent?.demo || null));
        await reload();
        nav('/join/waiting', { replace: true });
        return;
      }
      setStep((s) => s + 1);
    } catch (ex) { setErr(ex.code ? friendlyAuthError(ex) : ex.message); }
    setBusy(false);
  }
  const dob = () => `${f.year}-${String(MONTHS.indexOf(f.month) + 1).padStart(2, '0')}-${String(f.day).padStart(2, '0')}`;
  const strength = [f.password.length >= 8, /\d/.test(f.password), /[^A-Za-z0-9]/.test(f.password) || f.password.length >= 12].filter(Boolean).length;
  const year = new Date().getFullYear();

  return (
    <SplitLayout img={TAGS[step][0]} tagline={TAGS[step][1]}>
      <FormCard>
        <SunSteps step={step} />
        <form onSubmit={next} className="flex flex-col gap-5" noValidate>
          {step === 1 && (
            <>
              <div>
                <h1 className="font-headline text-headline-lg">{t('Enter your NGO code')}</h1>
                <p className="font-body text-body-md text-on-surface-variant mt-1">Your field worker or school gives you this.</p>
              </div>
              <CodeBoxes value={f.code} onChange={up('code')} />
              {IS_DEMO && <p className="font-body text-label-sm text-on-surface-variant">Demo: try code <button type="button" className="font-mono font-bold text-primary underline" onClick={() => setF((s) => ({ ...s, code: DEMO_INVITE_CODE }))}>{DEMO_INVITE_CODE}</button></p>}
            </>
          )}
          {step === 2 && (
            <>
              <div>
                <h1 className="font-headline text-headline-lg">{t('Create your login')}</h1>
                <p className="font-body text-body-md text-on-surface-variant mt-1">Only you will know this password.</p>
              </div>
              {f.codeInfo && <Alert tone="sage" icon="verified">Joining <strong>{f.codeInfo.orgName}</strong> · {f.codeInfo.centre}</Alert>}
              <Field label="Email" hint="Use your own email, or a parent’s if you don’t have one."><Input type="email" autoComplete="email" value={f.email} onChange={up('email')} placeholder="you@example.com" autoFocus /></Field>
              <Field label="Password">
                <PasswordInput autoComplete="new-password" value={f.password} onChange={up('password')} placeholder="Create a strong password" />
                <div className="flex gap-1.5 mt-1">{[0, 1, 2].map((i) => <span key={i} className={cx('h-1.5 flex-1 rounded-full transition-colors', i < strength ? ['bg-primary', 'bg-secondary', 'bg-tertiary'][strength - 1] : 'bg-outline-variant')} />)}</div>
                <span className="font-label text-label-sm text-on-surface-variant">Password strength</span>
              </Field>
              <Field label="Confirm password"><PasswordInput autoComplete="new-password" value={f.confirm} onChange={up('confirm')} placeholder="Type your password again" /></Field>
              <ul className="flex flex-col gap-1.5">
                {[['8+ characters', f.password.length >= 8], ['A number (0–9)', /\d/.test(f.password)]].map(([l, ok]) => (
                  <li key={l} className={cx('flex items-center gap-2 font-body text-body-sm', ok ? 'text-on-tertiary-container' : 'text-on-surface-variant')}>
                    <Icon name={ok ? 'check_circle' : 'radio_button_unchecked'} className={cx('text-[20px]', ok && 'text-tertiary')} fill={ok} />{l}
                  </li>
                ))}
              </ul>
            </>
          )}
          {step === 3 && (
            <>
              <div>
                <h1 className="font-headline text-headline-lg">{t("When's your birthday?")}</h1>
                <p className="font-body text-body-md text-on-surface-variant mt-1">This helps us put you in circles with people your age.</p>
              </div>
              <div className="grid grid-cols-[1fr_1.4fr_1.2fr] gap-3">
                <Field label="Day"><Select value={f.day} onChange={up('day')}><option value="">Day</option>{[...Array(31)].map((_, i) => <option key={i + 1}>{i + 1}</option>)}</Select></Field>
                <Field label="Month"><Select value={f.month} onChange={up('month')}><option value="">Month</option>{MONTHS.map((m) => <option key={m}>{m}</option>)}</Select></Field>
                <Field label="Year"><Select value={f.year} onChange={up('year')}><option value="">Year</option>{[...Array(9)].map((_, i) => <option key={i}>{year - 11 - i}</option>)}</Select></Field>
              </div>
              {f.day && f.month && f.year && ageFromDob(dob()) >= 12 && ageFromDob(dob()) <= 18 && (
                <Alert tone="sage" icon="groups">You’ll see circles for <strong>{AGE_BANDS[bandForAge(ageFromDob(dob()))]}</strong>.</Alert>
              )}
            </>
          )}
          {step === 4 && (
            <>
              <h1 className="font-headline text-headline-lg">{t('What should we call you?')}</h1>
              <Field label="Your name" right={<span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1"><Icon name="lock" className="text-base text-primary" />Only you can see this</span>}>
                <div className="relative">
                  <Icon name="lock" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary text-[20px]" />
                  <Input value={f.name} onChange={up('name')} placeholder="Your real name" className="pl-11" maxLength={40} autoFocus />
                </div>
              </Field>
              <Alert tone="peach" icon="shield">Locked with your password. Counsellors and other teens see your alias.</Alert>
              <div className="flex items-center justify-between rounded-md border border-outline-variant bg-surface px-4 py-3">
                <div><p className="font-label text-label-sm text-on-surface-variant">Your circle alias</p><p className="font-headline text-title-lg">{f.alias}</p></div>
                <Button size="sm" variant="soft" icon="shuffle" onClick={() => setF((s) => ({ ...s, alias: randomAlias() }))}>Shuffle</Button>
              </div>
              <div className="grid grid-cols-4 gap-2.5" role="radiogroup" aria-label="Pick an avatar">
                {AVATARS.slice(0, 8).map((a) => (
                  <button key={a} type="button" role="radio" aria-checked={f.avatar === a} onClick={() => setF((s) => ({ ...s, avatar: a }))}
                    className={cx('aspect-square rounded-md text-3xl flex items-center justify-center border-2 transition-all', f.avatar === a ? 'border-primary bg-card-peach scale-[1.03]' : 'border-outline-variant bg-surface hover:bg-surface-container')}>{a}</button>
                ))}
              </div>
            </>
          )}
          {step === 5 && (
            <>
              <h1 className="font-headline text-headline-lg">{t("Who's your parent or guardian?")}</h1>
              <Field label="Their mobile number">
                <div className="flex gap-2">
                  <span className="h-[46px] px-4 rounded-md bg-card-peach font-label text-label-lg flex items-center">+91</span>
                  <Input type="tel" inputMode="numeric" value={f.phone} onChange={(e) => setF((s) => ({ ...s, phone: e.target.value.replace(/[^\d ]/g, '').slice(0, 11) }))} placeholder="98765 43210" className="font-mono tracking-wider" autoFocus />
                </div>
              </Field>
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md">They are my</span>
                <div className="flex flex-wrap gap-2">
                  {['Mother', 'Father', 'Guardian', 'Other'].map((r) => (
                    <button key={r} type="button" onClick={() => setF((s) => ({ ...s, relation: r }))} aria-pressed={f.relation === r}
                      className={cx('px-4 py-2 rounded-full font-label text-label-md border transition-colors', f.relation === r ? 'bg-primary border-primary text-on-primary' : 'bg-surface border-outline hover:bg-surface-container')}>{r}</button>
                  ))}
                </div>
              </div>
              <Alert tone="peach" icon="shield_with_heart">They’ll get an SMS to say yes. They’ll never see your chats.</Alert>
            </>
          )}
          {err && <Alert tone="red" icon="error">{err}</Alert>}
          <div className="flex items-center gap-3">
            {step > 1 && <Button variant="ghost" onClick={back}>{t('Back')}</Button>}
            <Button type="submit" size="lg" className="flex-1" loading={busy} icon={step === 5 ? 'sms' : undefined}>{step === 5 ? 'Send SMS' : t('Next')}</Button>
          </div>
        </form>
        {step === 1 && (
          <div className="border-t border-outline-variant pt-4 flex flex-col items-center gap-2">
            <button type="button" onClick={() => setHelpCode(true)} className="font-label text-label-md hover:text-primary">Don’t have a code?</button>
            <Link to="/login" className="font-label text-label-md text-on-surface-variant hover:text-primary">{t('I already have an account')}</Link>
          </div>
        )}
      </FormCard>
      <Modal open={helpCode} onClose={() => setHelpCode(false)} className="max-w-md">
        <div className="p-7 flex flex-col gap-4">
          <h2 className="font-headline text-headline-md">Getting a code</h2>
          <p className="font-body text-body-md text-on-surface-variant">TruCare is only for teens in an NGO programme, so there are no public sign-ups. Ask your NGO field worker, mentor, or school counsellor for your 6-character code.</p>
          <p className="font-body text-body-md text-on-surface-variant">If you need to talk to someone right now, the helplines are always free: <strong>1098</strong>, <strong>14416</strong> or <strong>112</strong>.</p>
          <Button onClick={() => setHelpCode(false)}>Got it</Button>
        </div>
      </Modal>
    </SplitLayout>
  );
}

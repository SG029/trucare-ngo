import { Link } from 'react-router-dom';
import { useSession, homeFor } from '../lib/session';
import { Button, Icon, Logo } from '../components/ui';
import { DemoRibbon, GetHelpButton, LangToggle } from '../components/chrome';
import { TOPICS } from '../lib/util';
import { HELPLINES } from '../lib/config';

const Section = ({ id, className = '', children }) => (
  <section id={id} className={className}><div className="max-w-6xl mx-auto px-6 lg:px-8">{children}</div></section>
);

export function PublicHeader() {
  const { t, user, member } = useSession();
  return (
    <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur border-b border-outline-variant">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-2 sm:gap-3">
          <LangToggle className="hidden sm:inline-flex" />
          {user && member
            ? <Button to={homeFor(member)} variant="ghost" size="sm" icon="arrow_forward">Open TruCare</Button>
            : <Link to="/login" className="px-3 py-2 font-label text-label-lg text-on-surface hover:text-primary">{t('Log in')}</Link>}
          <Button to="/join" size="sm" className="hidden md:inline-flex">{t('Join with my NGO code')}</Button>
          <GetHelpButton />
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-low">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="font-body text-body-sm text-on-surface-variant max-w-md">Not an emergency service. For immediate crisis help, call 1098, 14416, or 112.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-label text-label-lg text-on-surface">
          <Link to="/about" className="hover:text-primary">About</Link>
          <Link to="/privacy" className="hover:text-primary">Privacy</Link>
          <Link to="/terms" className="hover:text-primary">Terms</Link>
          <Link to="/for-ngos" className="hover:text-primary">For NGOs</Link>
          <Link to="/guardian" className="hover:text-primary">Parents: your child’s data</Link>
          <Link to="/staff/signup" className="hover:text-primary">Counsellor sign-up</Link>
        </nav>
      </div>
    </footer>
  );
}

export default function Landing() {
  const { t } = useSession();
  return (
    <div className="min-h-screen flex flex-col">
      <DemoRibbon />
      <PublicHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute -top-24 -left-32 w-[420px] h-[420px] rounded-full bg-primary/15 blur-3xl" />
          <div className="absolute -top-10 right-0 w-[380px] h-[380px] rounded-full bg-secondary/25 blur-3xl" />
          <div className="relative max-w-6xl mx-auto px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col items-start gap-6 animate-pop-in">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary-container font-label text-label-md text-on-secondary-container">
                <Icon name="sunny" className="text-[18px] text-[#C98A00]" /> For teens (12–18) in NGO programmes
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface max-w-xl">{t("You don't have to figure it out alone.")}</h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-lg">Talk privately with a trusted NGO counsellor or join small, moderated group circles with teens who get what you’re going through.</p>
              <div className="flex flex-wrap gap-3">
                <Button to="/join" size="lg" icon="confirmation_number">{t('Join with my NGO code')}</Button>
                <Button to="/login" size="lg" variant="secondary">{t('I already have an account')}</Button>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-lg p-3 bg-gradient-to-br from-secondary/60 via-primary/30 to-card-peach shadow-lift">
                <img src="/img/teen-cushion.webp" alt="A teen sitting comfortably on a cushion, chatting on her phone" className="w-full aspect-[4/3] object-cover rounded-md" />
              </div>
              <div className="hidden md:flex absolute -bottom-6 -left-6 bg-surface-container-low rounded-lg shadow-lift px-4 py-3 items-center gap-3 border border-outline-variant">
                <span className="w-10 h-10 rounded-full bg-tertiary-container flex items-center justify-center"><Icon name="verified_user" className="text-on-tertiary-container" /></span>
                <span className="font-label text-label-md text-on-surface">Only verified NGO counsellors</span>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <Section id="how-it-works" className="py-16 lg:py-20 bg-surface-container">
          <h2 className="font-headline text-headline-lg text-on-surface">How TruCare works</h2>
          <p className="font-body text-body-md text-on-surface-variant mt-2">Three simple, parent-approved steps to enter your safe space.</p>
          <div className="grid md:grid-cols-3 gap-5 mt-8">
            {[
              ['confirmation_number', 'Get a code from your NGO', 'Your NGO mentor gives you a private invite code — no public sign-ups or strangers.'],
              ['sms', 'Your parent says yes by SMS', 'We send a quick, plain-language SMS so your parent or guardian can approve with a one-time code.'],
              ['forum', 'Talk or join a circle', 'Pick a nickname, message your NGO counsellor one-on-one, or listen in on a small peer circle.'],
            ].map(([icon, title, body], i) => (
              <article key={title} className="bg-card-peach rounded-lg p-6 flex flex-col gap-3 hover:-translate-y-1 transition-transform shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-full bg-surface-container-low flex items-center justify-center"><Icon name={icon} className="text-primary" /></span>
                  <span className="px-3 py-1 rounded-full bg-surface-container-low font-label text-label-sm">Step {i + 1}</span>
                </div>
                <h3 className="font-headline text-title-lg text-on-surface">{title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">{body}</p>
              </article>
            ))}
          </div>
        </Section>

        {/* Features */}
        <Section className="py-16 lg:py-20">
          <h2 className="font-headline text-headline-lg text-on-surface">Support that fits how you want to talk</h2>
          <p className="font-body text-body-md text-on-surface-variant mt-2">Whether you want quiet one-on-one time or a small circle of peers, you choose.</p>
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <article className="bg-surface-container-low rounded-lg p-6 border border-outline-variant shadow-soft flex flex-col gap-4">
              <img src="/img/teen-waving.webp" alt="" className="w-full aspect-[16/10] object-cover rounded-md bg-card-peach" />
              <h3 className="flex items-center gap-3 font-headline text-headline-md"><span className="w-10 h-10 rounded-full bg-card-peach flex items-center justify-center"><Icon name="chat_bubble" /></span>Chat with your counsellor</h3>
              <p className="font-body text-body-md text-on-surface-variant">Message a trained, verified counsellor from your NGO anytime you feel stuck, worried, or just need someone to listen without judgement.</p>
            </article>
            <article className="bg-surface-container-low rounded-lg p-6 border border-outline-variant shadow-soft flex flex-col gap-4">
              <img src="/img/sunrise.webp" alt="" className="w-full aspect-[16/10] object-cover rounded-md bg-card-peach" />
              <h3 className="flex items-center gap-3 font-headline text-headline-md"><span className="w-10 h-10 rounded-full bg-tertiary-container flex items-center justify-center"><Icon name="groups" /></span>Group circles</h3>
              <p className="font-body text-body-md text-on-surface-variant">Join a small, counsellor-led circle of 5–8 teens around topics that matter right now. Speak up or just listen — both are welcome.</p>
              <div className="flex flex-wrap gap-2">{TOPICS.map((tp) => <span key={tp.id} className={`px-3.5 py-1 rounded-full font-label text-label-sm ${tp.chip}`}>{tp.label}</span>)}</div>
            </article>
          </div>
        </Section>

        {/* Safe by design */}
        <section id="safe-by-design" className="py-16 bg-tertiary-container/70">
          <div className="max-w-6xl mx-auto px-6 lg:px-8 text-center">
            <h2 className="font-headline text-headline-lg text-on-tertiary-container">Safe by design</h2>
            <p className="font-body text-body-md text-on-tertiary-container/80 mt-2">Built with Indian child-safety standards from the ground up.</p>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              {[['verified_user', 'Only verified counsellors'], ['lock', 'No private messages between kids'], ['visibility_off', 'Your real name stays private'], ['videocam_off', 'Circles are never recorded']].map(([i, l]) => (
                <span key={l} className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-surface-container-low font-label text-label-lg text-on-surface shadow-soft"><Icon name={i} className="text-[20px]" />{l}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Parents */}
        <Section id="for-parents" className="py-16 lg:py-20">
          <span className="px-3 py-1 rounded-full bg-card-peach font-label text-label-sm">For parents &amp; guardians</span>
          <h2 className="font-headline text-headline-lg text-on-surface mt-3">Clear consent, real privacy, full control</h2>
          <div className="grid md:grid-cols-3 gap-5 mt-8">
            {[
              ['task_alt', 'What you approve', 'Before your child joins, you receive an SMS from their NGO programme and confirm your consent with a one-time code.'],
              ['lock_person', 'What you’ll never see', 'Private chats with counsellors and group circle discussions stay confidential — so teens feel safe opening up honestly.'],
              ['delete_sweep', 'How to delete data', 'Withdraw consent, download, or permanently erase your child’s account and records anytime.'],
            ].map(([i, title, body]) => (
              <article key={title} className="bg-surface-container-low rounded-lg p-6 border border-outline-variant shadow-soft flex flex-col gap-3">
                <span className="w-11 h-11 rounded-full bg-card-peach flex items-center justify-center"><Icon name={i} /></span>
                <h3 className="font-headline text-title-lg">{title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">{body}</p>
              </article>
            ))}
          </div>
          <Button to="/guardian" variant="secondary" className="mt-6" icon="manage_accounts">Manage your child’s data</Button>
        </Section>

        {/* Helplines */}
        <section id="helpline" className="py-14 bg-card-peach">
          <div className="max-w-6xl mx-auto px-6 lg:px-8 grid lg:grid-cols-[1fr_2fr] gap-8 items-center">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Need urgent support right now?</h2>
              <p className="font-body text-body-md text-on-surface-variant mt-2">Tap any number to call free, confidential 24/7 helplines across India.</p>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {HELPLINES.map((h) => (
                <a key={h.id} href={`tel:${h.number}`} className="bg-surface-container-low rounded-lg p-5 flex flex-col gap-3 hover:-translate-y-1 transition-transform shadow-soft">
                  <span className="flex items-center justify-between font-label text-label-lg">{h.name}<span className="w-9 h-9 rounded-full bg-error text-white flex items-center justify-center"><Icon name={h.icon === 'emergency' ? 'emergency' : 'call'} className="text-[18px]" /></span></span>
                  <span className="font-mono text-mono-lg text-on-surface">{h.number}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

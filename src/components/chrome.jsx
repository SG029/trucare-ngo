import { useEffect, useRef } from 'react';
import { useChat } from '../lib/hooks';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSession } from '../lib/session';
import { HELPLINES, IS_DEMO } from '../lib/config';
import { Button, EmojiAvatar, Icon, Logo, Modal } from './ui';
import { cx } from '../lib/util';

export function LangToggle({ className = '' }) {
  const { lang, setLang } = useSession();
  return (
    <div className={cx('inline-flex items-center p-1 rounded-full bg-surface-container border border-outline-variant', className)} role="group" aria-label="Language">
      {[['en', 'EN'], ['hi', 'हि']].map(([k, l]) => (
        <button key={k} type="button" onClick={() => setLang(k)} aria-pressed={lang === k}
          className={cx('px-3 py-1 rounded-full font-label text-label-sm transition-colors', lang === k ? 'bg-surface-container-low text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface')}>{l}</button>
      ))}
    </div>
  );
}

export function GetHelpButton({ size = 'sm', className = '' }) {
  const { setHelpOpen, t } = useSession();
  return <Button variant="danger" size={size} icon="favorite" onClick={() => setHelpOpen(true)} className={className}>{t('Get help')}</Button>;
}

export function ExitButton() {
  const { quickExit, t } = useSession();
  return (
    <button type="button" onClick={quickExit} title="Quick exit — leaves TruCare right away (or press Esc twice)"
      className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-on-surface font-label text-label-md hover:bg-surface-container transition-colors">
      <Icon name="close" className="text-lg" />{t('Exit')}
    </button>
  );
}

// Double-press Escape anywhere = quick exit (only on teen-facing screens)
export function useQuickExitShortcut() {
  const { quickExit, helpOpen } = useSession();
  useEffect(() => {
    let last = 0;
    const h = (e) => {
      if (e.key !== 'Escape' || helpOpen) return;
      const n = Date.now(); if (n - last < 600) quickExit(); last = n;
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [quickExit, helpOpen]);
}

export function GetHelpModal() {
  const { helpOpen, setHelpOpen, member, t } = useSession();
  const nav = useNavigate();
  const isKid = member?.role === 'kid' && member.consentStatus === 'approved';
  const tiles = [
    ...HELPLINES.map((h) => ({ ...h, href: `tel:${h.number}`, title: `${h.name} ${h.number}` })),
    { id: 'msg', title: t('Message my counsellor'), desc: isKid ? `Send a private note to ${member.counsellorName || 'your NGO counsellor'}.` : 'Log in to message your NGO counsellor.', icon: 'chat_bubble', sage: true },
  ];
  return (
    <Modal open={helpOpen} onClose={() => setHelpOpen(false)} className="max-w-xl" labelledBy="gethelp-title">
      <div className="p-7 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 id="gethelp-title" className="flex items-center gap-3 font-headline text-headline-md text-on-surface">
            <span className="w-10 h-10 rounded-full bg-error/15 flex items-center justify-center"><Icon name="favorite" className="text-error" fill /></span>
            {t('Get help now')}
          </h2>
          <button type="button" onClick={() => setHelpOpen(false)} className="w-10 h-10 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {tiles.map((h) => {
            const inner = (
              <>
                <span className={cx('w-10 h-10 rounded-full flex items-center justify-center shrink-0', h.sage ? 'bg-surface-container-low text-on-surface' : 'bg-error text-white')}><Icon name={h.icon} /></span>
                <span className="flex flex-col gap-0.5 text-left">
                  <span className="font-headline text-title-lg text-on-surface">{h.title}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">{h.desc}</span>
                </span>
              </>
            );
            const cls = cx('flex items-start gap-3 p-4 rounded-md transition-transform hover:-translate-y-0.5', h.sage ? 'bg-tertiary-container' : 'bg-card-peach');
            return h.href
              ? <a key={h.id} href={h.href} className={cls}>{inner}</a>
              : <button key={h.id} type="button" className={cls} onClick={() => { setHelpOpen(false); nav(isKid ? '/app/talk' : '/login'); }}>{inner}</button>;
          })}
        </div>
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-outline-variant">
          <p className="font-headline text-title-lg text-on-surface">{t('You did the right thing by reaching out.')}</p>
          <Button variant="secondary" size="sm" onClick={() => setHelpOpen(false)}>{t('Close')}</Button>
        </div>
      </div>
    </Modal>
  );
}

export function DemoRibbon() {
  if (!IS_DEMO) return null;
  return (
    <div className="bg-on-surface text-surface text-center font-label text-label-sm py-1.5 px-4">
      Demo mode — sample data saved only in this browser. Add your Firebase keys to go live.
    </div>
  );
}

// ---------- teen auth / join split layout ----------
export function SplitLayout({ img, tagline, children, badge }) {
  useQuickExitShortcut();
  return (
    <div className="min-h-screen flex flex-col">
      <DemoRibbon />
      <header className="h-16 px-6 lg:px-8 flex items-center justify-between border-b border-outline-variant bg-surface/90 backdrop-blur sticky top-0 z-30">
        <Logo />
        <div className="flex items-center gap-2"><LangToggle /><ExitButton /><GetHelpButton /></div>
      </header>
      <div className="flex-1 grid lg:grid-cols-2">
        <aside className="hidden lg:flex warm-gradient relative flex-col items-center justify-center gap-8 p-10 overflow-hidden">
          <div className="relative">
            <div className="w-[280px] h-[280px] rounded-lg bg-surface-container-low/85 p-3 shadow-lift">
              <img src={img || '/img/teen-waving.webp'} alt="" className="w-full h-full object-cover rounded-md" />
            </div>
            {badge && <span className="absolute -bottom-3 -right-3 w-11 h-11 rounded-full bg-tertiary text-on-tertiary border-4 border-surface-container-low flex items-center justify-center"><Icon name={badge} /></span>}
          </div>
          <p className="font-headline text-headline-lg text-on-surface text-center max-w-sm">{tagline}</p>
        </aside>
        <main className="flex items-center justify-center p-6 py-10">
          <div className="w-full max-w-[460px] flex flex-col gap-4 animate-pop-in">{children}</div>
        </main>
      </div>
    </div>
  );
}

export const FormCard = ({ children, className = '' }) => (
  <div className={cx('bg-surface-container-low rounded-lg border border-outline-variant shadow-lift p-7 flex flex-col gap-5', className)}>{children}</div>
);

// ---------- teen app layout ----------
function KidNotifier() {
  const { member, orgId } = useSession();
  const chat = useChat(orgId, member?.id);
  const last = useRef(null);
  useEffect(() => {
    const n = chat?.unreadForKid || 0;
    if (last.current !== null && n > last.current && document.hidden && localStorage.getItem('tc-notify') === '1' && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification('TruCare', { body: 'You have a new message', icon: '/favicon.svg', tag: 'trucare-msg' }); } catch { /* */ }
    }
    last.current = n;
  }, [chat?.unreadForKid]);
  return null;
}

export function KidLayout() {
  const { member, orgId, privateName, t } = useSession();
  useQuickExitShortcut();
  const chat = useChat(orgId, member?.id);
  const unread = chat?.unreadForKid > 0;
  const tabs = [['/app', 'Home', 'home'], ['/app/talk', 'Talk', 'forum'], ['/app/circles', 'Circles', 'groups'], ['/app/me', 'Me', 'person']];
  return (
    <div className="min-h-screen flex flex-col">
      <DemoRibbon />
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur border-b border-outline-variant">
        <div className="h-16 max-w-[1280px] mx-auto px-6 lg:px-8 flex items-center justify-between gap-4">
          <Logo to="/app" />
          <nav className="flex items-center gap-1 p-1 rounded-full bg-surface-container-low border border-outline-variant" aria-label="Main">
            {tabs.map(([to, label, icon]) => (
              <NavLink key={to} to={to} end={to === '/app'}
                className={({ isActive }) => cx('inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-label-md transition-colors',
                  isActive ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface hover:bg-surface-container')}>
                <Icon name={icon} className="text-[18px] hidden md:inline" />{t(label)}
                {to === '/app/talk' && unread && <span className="w-2 h-2 rounded-full bg-error" aria-label="New message" />}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/app/me" className="hidden md:inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-surface-container-low border border-outline-variant hover:bg-surface-container">
              <EmojiAvatar emoji={member?.avatar} size="xs" />
              <span className="font-label text-label-md text-on-surface max-w-[110px] truncate">{privateName || member?.alias}</span>
            </Link>
            <ExitButton /><GetHelpButton />
          </div>
        </div>
      </header>
      <KidNotifier />
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-6 lg:px-8 py-8"><Outlet /></main>
    </div>
  );
}

// ---------- staff / admin layout ----------
export function StaffLayout({ nav, sub, footer }) {
  return (
    <div className="min-h-screen flex flex-col">
      <DemoRibbon />
      <div className="flex-1 flex">
        <aside className="w-[256px] shrink-0 border-r border-outline-variant bg-surface-container-low flex flex-col sticky top-0 h-screen">
          <div className="px-5 h-[72px] flex items-center"><Logo sub={sub} to={nav[0].to} /></div>
          <nav className="flex-1 px-3 py-2 flex flex-col gap-1 overflow-y-auto" aria-label="Sections">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) => cx('flex items-center gap-3 px-3.5 py-2.5 rounded-full font-label text-label-lg transition-colors',
                  isActive ? (n.danger ? 'bg-error text-white' : 'bg-primary text-on-primary shadow-[0_8px_20px_-6px_rgba(255,122,89,0.45)]') : 'text-on-surface hover:bg-surface-container')}>
                {({ isActive }) => (
                  <>
                    <Icon name={n.icon} className="text-[20px]" />
                    <span className="flex-1">{n.label}</span>
                    {n.badge > 0 && <span className={cx('min-w-[22px] h-[22px] px-1.5 rounded-full text-label-sm font-label flex items-center justify-center', isActive ? 'bg-white/90 text-on-surface' : 'bg-card-peach text-on-primary-container')}>{n.badge}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="p-3">{footer}</div>
        </aside>
        <div className="flex-1 min-w-0 flex flex-col"><Outlet /></div>
      </div>
    </div>
  );
}

export function PageHeader({ title, sub, children, back }) {
  return (
    <header className="sticky top-0 z-20 bg-surface/90 backdrop-blur border-b border-outline-variant px-8 min-h-[72px] py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {back && <Link to={back} className="w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Back"><Icon name="arrow_back" /></Link>}
        <div className="min-w-0">
          <h1 className="font-headline text-headline-md text-on-surface truncate flex items-center gap-3">{title}</h1>
          {sub && <p className="font-body text-body-sm text-on-surface-variant">{sub}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Search by alias…' }) {
  return (
    <label className="relative block w-64">
      <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full h-10 rounded-full bg-surface-container-low border border-outline pl-10 pr-4 font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary" />
    </label>
  );
}

import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cx, AVATAR_BG, initials } from '../lib/util';
import ICONS from '../lib/iconmap';

// Icons come from a subset of Material Symbols (see scripts/subset-icons.py).
export const Icon = ({ name, className = '', fill = false, ...p }) => {
  const cp = ICONS[name];
  if (!cp && import.meta.env.DEV) console.warn(`Icon "${name}" is not in the subset — run scripts/subset-icons.py`);
  return <span className={cx('material-symbols-outlined select-none', fill && 'icon-fill', className)} aria-hidden="true" {...p}>{cp ? String.fromCodePoint(cp) : ''}</span>;
};

export function Logo({ sub, to = '/', className = '' }) {
  return (
    <Link to={to} className={cx('flex items-center gap-2.5 group', className)} aria-label="TruCare home">
      <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
        <g stroke="#FFB627" strokeWidth="3" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="20" y1="3.5" x2="20" y2="8" transform={`rotate(${a} 20 20)`} />
          ))}
        </g>
        <circle cx="20" cy="20" r="9.5" fill="#FF7A59" />
        <path d="M15.5 18.6c0-1.9 2-3.1 4.5-3.1s4.5 1.2 4.5 3.1-2 3.1-4.5 3.1c-.6 0-1.2-.1-1.7-.2l-2 1.3.5-1.9c-.8-.6-1.3-1.4-1.3-2.3z" fill="#FFF7EF" />
      </svg>
      <span className="flex flex-col leading-tight">
        <span className="font-headline font-extrabold text-[20px] text-on-surface tracking-tight">TruCare</span>
        {sub && <span className="font-label text-label-sm text-on-surface-variant">{sub}</span>}
      </span>
    </Link>
  );
}

const variants = {
  primary: 'bg-primary text-on-primary shadow-[0_8px_20px_-4px_rgba(255,122,89,0.35)] hover:brightness-[1.03] hover:-translate-y-px',
  secondary: 'bg-surface-container-low text-on-surface border border-outline hover:bg-surface-container',
  soft: 'bg-card-peach text-on-primary-container hover:bg-[#FFD8C4]',
  danger: 'bg-error text-white shadow-[0_6px_16px_-4px_rgba(229,72,77,0.35)] hover:brightness-105',
  ghost: 'text-on-surface hover:bg-surface-container',
  sage: 'bg-tertiary-container text-on-tertiary-container hover:brightness-[0.98]',
  white: 'bg-surface-container-low text-on-surface shadow-[0_8px_20px_-4px_rgba(59,42,63,0.12)] hover:bg-surface',
};
const sizes = { sm: 'px-3.5 py-1.5 text-label-md min-h-[34px]', md: 'px-5 py-2.5 text-label-lg min-h-[44px]', lg: 'px-6 py-3 text-label-lg min-h-[48px]' };

export function Button({ as: As = 'button', variant = 'primary', size = 'md', icon, iconRight, className = '', children, loading, disabled, ...p }) {
  const Comp = p.to ? Link : As;
  return (
    <Comp
      {...(Comp === 'button' ? { type: p.type || 'button' } : {})}
      disabled={disabled || loading}
      className={cx('inline-flex items-center justify-center gap-2 rounded-full font-label transition-all duration-150 ease-out active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap', variants[variant], sizes[size], className)}
      {...p}
    >
      {loading ? <Spinner className="w-4 h-4" /> : icon && <Icon name={icon} className="text-[20px]" />}
      {children}
      {iconRight && <Icon name={iconRight} className="text-[20px]" />}
    </Comp>
  );
}

export const Spinner = ({ className = 'w-6 h-6' }) => (
  <svg className={cx('animate-spin text-current', className)} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" /><path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
);

export const Card = ({ className = '', children, as: As = 'div', ...p }) => (
  <As className={cx('bg-surface-container-low rounded-lg border border-outline-variant shadow-soft', className)} {...p}>{children}</As>
);

export const Chip = ({ className = '', children, active, onClick, ...p }) => {
  const C = onClick ? 'button' : 'span';
  return (
    <C type={onClick ? 'button' : undefined} onClick={onClick}
      className={cx('inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-label-sm whitespace-nowrap transition-colors',
        active === undefined ? '' : active ? 'bg-primary text-on-primary' : 'bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container', className)} {...p}>
      {children}
    </C>
  );
};

export function EmojiAvatar({ emoji = '🙂', size = 'md', ring, className = '' }) {
  const s = { xs: 'w-7 h-7 text-sm', sm: 'w-9 h-9 text-lg', md: 'w-11 h-11 text-xl', lg: 'w-14 h-14 text-2xl', xl: 'w-20 h-20 text-4xl' }[size];
  return <span className={cx('rounded-full inline-flex items-center justify-center shrink-0', AVATAR_BG[emoji] || 'bg-card-peach', s, ring && 'ring-2 ring-primary ring-offset-2 ring-offset-surface-container-low', className)} aria-hidden="true">{emoji}</span>;
}

export function StaffAvatar({ person, size = 'md', online, className = '' }) {
  const s = { xs: 'w-7 h-7 text-[10px]', sm: 'w-9 h-9 text-xs', md: 'w-11 h-11 text-sm', lg: 'w-16 h-16 text-lg', xl: 'w-20 h-20 text-xl' }[size];
  const dot = { xs: 'w-2 h-2', sm: 'w-2.5 h-2.5', md: 'w-3 h-3', lg: 'w-4 h-4', xl: 'w-4 h-4' }[size];
  return (
    <span className={cx('relative shrink-0 inline-block', className)}>
      {person?.photo
        ? <img src={person.photo} alt="" className={cx('rounded-full object-cover border-2 border-card-peach', s)} />
        : <span className={cx('rounded-full inline-flex items-center justify-center bg-card-peach text-on-primary-container font-label font-semibold', s)}>{initials(person?.name || '?')}</span>}
      {online !== undefined && <span className={cx('absolute bottom-0 right-0 rounded-full border-2 border-surface-container-low', dot, online ? 'bg-tertiary' : 'bg-outline')} />}
    </span>
  );
}

export function Modal({ open, onClose, children, className = '', labelledBy }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', k);
    setTimeout(() => ref.current?.querySelector('button, input, textarea, select')?.focus(), 30);
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="absolute inset-0 bg-on-surface/45 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={ref} className={cx('relative bg-surface-container-low rounded-lg shadow-[0_24px_60px_-12px_rgba(59,42,63,0.35)] w-full max-h-[90vh] overflow-y-auto animate-pop-in', className)}>{children}</div>
    </div>
  );
}

// Field links its label to the input inside it (via an id shared through context), so the
// label's accessible name is just the label text — buttons inside the field don't leak into it.
const FieldIdCtx = createContext(null);
export function Field({ label, hint, error, right, children, className = '' }) {
  const id = useId();
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      {(label || right) && (
        <span className="flex items-center justify-between gap-2">
          {label && <label htmlFor={id} className="font-label text-label-md text-on-surface">{label}</label>}
          {right}
        </span>
      )}
      <FieldIdCtx.Provider value={id}>{children}</FieldIdCtx.Provider>
      {hint && !error && <span className="font-body text-label-sm text-on-surface-variant">{hint}</span>}
      {error && <span className="font-body text-label-sm text-error flex items-center gap-1"><Icon name="error" className="text-base" />{error}</span>}
    </div>
  );
}
const useFieldId = (id) => { const ctx = useContext(FieldIdCtx); return id || ctx || undefined; };

export const inputCls = 'w-full min-h-[46px] rounded-md bg-surface border border-outline px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition';
export const Input = (p) => { const id = useFieldId(p.id); return <input {...p} id={id} className={cx(/(^|\s)!?w-/.test(p.className || '') ? inputCls.replace('w-full ', '') : inputCls, p.className)} />; };
export const Textarea = (p) => { const id = useFieldId(p.id); return <textarea rows={3} {...p} id={id} className={cx(inputCls, 'resize-y', p.className)} />; };
export const Select = ({ children, className = '', ...p }) => {
  const toks = className.split(/\s+/).filter(Boolean);
  const wrap = toks.filter((t) => /^(w-|max-w-|flex-|self-)/.test(t)).join(' ');
  const inner = toks.filter((t) => !/^(w-|max-w-|flex-|self-)/.test(t)).join(' ');
  const id = useFieldId(p.id);
  return (
  <div className={cx('relative', wrap)}>
    <select {...p} id={id} className={cx(inputCls, 'appearance-none pr-10 bg-none', inner)}>{children}</select>
    <Icon name="expand_more" className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
  </div>
  );
};

export function PasswordInput(p) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...p} type={show ? 'text' : 'password'} className="pr-12" />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full text-on-surface-variant hover:bg-surface-container" aria-label={show ? 'Hide password' : 'Show password'}>
        <Icon name={show ? 'visibility_off' : 'visibility'} className="text-[20px]" />
      </button>
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cx('relative w-11 h-6 rounded-full transition-colors shrink-0', checked ? 'bg-primary' : 'bg-outline')}>
      <span className={cx('absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-5')} />
    </button>
  );
}

export function Checkbox({ checked, onChange, children, className = '' }) {
  return (
    <label className={cx('flex items-start gap-3 cursor-pointer', className)}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 w-5 h-5 rounded-[6px] border-outline text-primary focus:ring-primary" />
      <span className="font-body text-body-sm text-on-surface">{children}</span>
    </label>
  );
}

export const Alert = ({ tone = 'peach', icon = 'info', children, className = '' }) => {
  const tones = { peach: 'bg-card-peach text-on-primary-container', sage: 'bg-tertiary-container text-on-tertiary-container', red: 'bg-[#FDE4E4] text-[#8A1F24]', marigold: 'bg-secondary-container text-on-secondary-container' };
  return (
    <div className={cx('flex items-start gap-3 rounded-md px-4 py-3 font-body text-body-sm', tones[tone], className)} role={tone === 'red' ? 'alert' : undefined}>
      <Icon name={icon} className="text-[20px] mt-px" />
      <div className="flex-1">{children}</div>
    </div>
  );
};

export const Badge = ({ tone = 'peach', children, className = '' }) => {
  const tones = {
    peach: 'bg-card-peach text-on-primary-container', sage: 'bg-tertiary-container text-on-tertiary-container',
    marigold: 'bg-secondary-container text-on-secondary-container', red: 'bg-error text-white', grey: 'bg-surface-container text-on-surface-variant',
    coral: 'bg-primary text-on-primary', redsoft: 'bg-[#FDE4E4] text-[#8A1F24]',
  };
  return <span className={cx('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap', tones[tone], className)}>{children}</span>;
};

export function Empty({ icon = 'sunny', title, children, className = '' }) {
  return (
    <div className={cx('flex flex-col items-center justify-center text-center gap-2 py-10 px-6', className)}>
      <span className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center mb-1"><Icon name={icon} className="text-3xl text-[#B07800]" /></span>
      <p className="font-headline text-title-lg text-on-surface">{title}</p>
      {children && <div className="font-body text-body-sm text-on-surface-variant max-w-sm">{children}</div>}
    </div>
  );
}

export function FullLoader() {
  return <div className="min-h-screen flex items-center justify-center text-primary"><Spinner className="w-9 h-9" /></div>;
}

export function useToast() {
  const [msg, setMsg] = useState(null);
  useEffect(() => { if (!msg) return undefined; const t = setTimeout(() => setMsg(null), 3200); return () => clearTimeout(t); }, [msg]);
  const node = msg ? (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-on-surface text-surface px-5 py-3 rounded-full shadow-lg font-label text-label-lg flex items-center gap-2 animate-pop-in" role="status">
      <Icon name="check_circle" className="text-tertiary" fill />{msg}
    </div>
  ) : null;
  return [node, setMsg];
}

export function SunSteps({ step, total = 6 }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {[...Array(total)].map((_, i) => (
          <span key={i} className="flex items-center gap-1.5 flex-1 last:flex-none">
            <span className={cx('w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors',
              i < step - 1 ? 'bg-tertiary text-on-tertiary' : i === step - 1 ? 'bg-secondary text-on-secondary shadow-[0_0_0_4px_rgba(255,182,39,0.25)]' : 'text-on-surface-variant')}>
              <Icon name={i < step - 1 ? 'check' : 'sunny'} className="text-[18px]" />
            </span>
            {i < total - 1 && <span className={cx('h-1 rounded-full flex-1', i < step - 1 ? 'bg-tertiary' : 'bg-outline-variant')} />}
          </span>
        ))}
      </div>
      <span className="font-label text-label-sm text-on-surface-variant">Step {step} of {total}</span>
    </div>
  );
}
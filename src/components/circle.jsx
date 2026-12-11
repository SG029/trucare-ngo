import { useEffect, useRef } from 'react';
import { cx, fmtTime } from '../lib/util';
import { EmojiAvatar, Icon, StaffAvatar } from './ui';

// Participants seated in a circle around the host counsellor.
export function CircleViz({ host, people, meId, hostLabel = 'Host', onAction, size = 300 }) {
  const r = size * 0.38;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <div className="absolute rounded-full border-2 border-dashed border-outline" style={{ inset: size / 2 - r }} />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
        <span className="rounded-full ring-4 ring-secondary bg-surface-container-low p-1"><StaffAvatar person={host} size="lg" /></span>
        <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low font-label text-label-sm shadow-sm whitespace-nowrap">{host?.name?.split(' ')[0] || 'Counsellor'} ({hostLabel})</span>
      </div>
      {people.map((p, i) => {
        const a = (-90 + (360 / Math.max(people.length, 1)) * i) * (Math.PI / 180);
        const x = size / 2 + r * Math.cos(a); const y = size / 2 + r * Math.sin(a);
        const me = p.id === meId;
        return (
          <div key={p.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 group" style={{ left: x, top: y }}>
            <span className="relative">
              <EmojiAvatar emoji={p.avatar} size="md" className={cx(me && 'ring-2 ring-primary ring-offset-2', p.muted && 'opacity-60')} />
              {p.muted && <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-on-surface text-surface flex items-center justify-center"><Icon name="mic_off" className="text-[13px]" /></span>}
              {onAction && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full hidden group-hover:flex group-focus-within:flex gap-1 bg-surface-container-low rounded-full shadow-lift p-1 z-10">
                  <button type="button" onClick={() => onAction('mute', p)} className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center" title={p.muted ? 'Unmute' : 'Mute'} aria-label={p.muted ? `Unmute ${p.alias}` : `Mute ${p.alias}`}><Icon name={p.muted ? 'mic' : 'mic_off'} className="text-[18px]" /></button>
                  <button type="button" onClick={() => onAction('remove', p)} className="w-8 h-8 rounded-full hover:bg-[#FDE4E4] text-error flex items-center justify-center" title="Remove" aria-label={`Remove ${p.alias}`}><Icon name="person_remove" className="text-[18px]" /></button>
                </span>
              )}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-surface-container-low font-label text-label-sm shadow-sm whitespace-nowrap">{p.alias}{me ? ' (You)' : ''}</span>
          </div>
        );
      })}
    </div>
  );
}

export function CircleChat({ messages, meId, hostId }) {
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages?.length]);
  return (
    <div className="flex-1 overflow-y-auto scroll-thin p-6 flex flex-col gap-4">
      {(messages || []).length === 0 && <p className="m-auto font-body text-body-sm text-on-surface-variant">The circle is quiet. Say hello when you’re ready 👋</p>}
      {(messages || []).map((m) => {
        const mine = m.uid === meId;
        const isHost = m.role === 'staff';
        return (
          <div key={m.id} className={cx('flex gap-3 max-w-[85%]', mine ? 'self-end flex-row-reverse' : 'self-start')}>
            {!mine && (isHost ? <StaffAvatar person={{ name: m.alias }} size="sm" /> : <EmojiAvatar emoji={m.avatar} size="sm" />)}
            <div className={cx('flex flex-col gap-1', mine && 'items-end')}>
              <span className="font-label text-label-sm text-on-surface-variant">{mine ? `${m.alias} (You)` : isHost ? `${m.alias} · Host` : m.alias} · {fmtTime(m.at)}</span>
              <div className={cx('px-4 py-3 rounded-lg font-body text-body-md whitespace-pre-wrap break-words', mine ? 'bg-primary text-on-primary rounded-tr-sm' : isHost ? 'bg-secondary-container rounded-tl-sm' : 'bg-card-peach rounded-tl-sm')}>{m.text}</div>
            </div>
          </div>
        );
      })}
      <div ref={end} />
      {hostId && null}
    </div>
  );
}

export function timeLeft(c, now) {
  const end = c.start + c.duration * 60000;
  const s = Math.max(0, Math.floor((end - now) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`;
}

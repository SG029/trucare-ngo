import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useCircles, useStaffList, useWatch, upcoming, canJoinCircle, useNow } from '../../lib/hooks';
import { requestTalk, saveWin, watchMyRequest } from '../../lib/api';
import { fmtWhen, fmtTime, fmtDay, greeting, topicOf, cx } from '../../lib/util';
import { Button, Card, Icon, StaffAvatar, useToast } from '../../components/ui';

export default function Home() {
  const { member, orgId, privateName, t } = useSession();
  const nav = useNavigate();
  const staff = useStaffList(orgId);
  const circles = useCircles(orgId, member.ageBand);
  const myReq = useWatch((cb) => watchMyRequest(orgId, member.id, cb), [orgId, member.id], null);
  const now = useNow();
  const [busy, setBusy] = useState(false);
  const [win, setWin] = useState({ emoji: '🌱', text: '' });
  const [toast, showToast] = useToast();

  const counsellor = staff.find((s) => s.id === member.counsellorId);
  const live = circles.filter((c) => upcoming(c, now));
  const mine = live.filter((c) => c.rsvps?.includes(member.id));
  const next = mine[0];
  const others = live.filter((c) => c.id !== next?.id).slice(0, 3);

  async function talk() {
    setBusy(true);
    if (!myReq) await requestTalk(orgId, member).catch(() => {});
    nav('/app/talk');
  }
  async function saveMyWin() {
    if (!win.text.trim()) { showToast('Write a few words about your win first'); return; }
    await saveWin(orgId, member, win.emoji, win.text.trim());
    setWin({ emoji: '🌱', text: '' }); showToast('Win saved. Proud of you! 🎉');
  }

  return (
    <div className="grid grid-cols-12 gap-6 items-stretch animate-pop-in">
      <h1 className="col-span-12 font-headline text-headline-lg text-on-surface">{t(greeting())}, {privateName || member.alias} ☀️</h1>

      <section className="col-span-12 lg:col-span-8 rounded-lg bg-gradient-to-br from-primary/70 via-primary/50 to-secondary/70 p-8 shadow-[0_16px_40px_-10px_rgba(255,122,89,0.28)] grid md:grid-cols-12 items-center gap-6">
        <div className="md:col-span-7 flex flex-col items-start gap-4">
          <h2 className="font-headline text-headline-lg text-on-primary">{t('Want to talk to someone?')}</h2>
          <p className="font-body text-body-md text-on-primary/90">{t('Your NGO counsellors are here to listen whenever you need a safe, private chat.')}</p>
          {myReq
            ? <Button variant="white" size="lg" icon="hourglass_top" to="/app/talk">You’re in the queue · {Math.max(1, Math.round((now - myReq.createdAt) / 60000))}m</Button>
            : <Button variant="white" size="lg" onClick={talk} loading={busy}><Icon name="chat_bubble" className="text-primary text-xl" />{t('I want to talk')}</Button>}
        </div>
        <div className="md:col-span-5">
          <img src="/img/teen-cushion.webp" alt="" className="w-full aspect-[4/3] object-cover rounded-md shadow-lift" />
        </div>
      </section>

      <Card as="aside" className="col-span-12 lg:col-span-4 p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-4">
          <span className="font-label text-label-sm text-on-surface-variant">{t('Your counsellor')}</span>
          {counsellor ? (
            <>
              <div className="flex items-center gap-3.5">
                <StaffAvatar person={counsellor} size="lg" online={!!counsellor.online} />
                <div>
                  <h3 className="font-headline text-title-lg">{counsellor.name}</h3>
                  <span className={cx('inline-flex items-center gap-1.5 font-label text-label-sm', counsellor.online ? 'text-on-tertiary-container' : 'text-on-surface-variant')}>
                    <span className={cx('w-2 h-2 rounded-full', counsellor.online ? 'bg-tertiary' : 'bg-outline')} />{counsellor.online ? t('Online now') : t('Away')}
                  </span>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">Verified youth counsellor · {(counsellor.languages || []).join(' & ')}</p>
            </>
          ) : (
            <p className="font-body text-body-sm text-on-surface-variant">You don’t have a counsellor yet. Tap <strong>“I want to talk”</strong> and the next available counsellor from your NGO will reply.</p>
          )}
        </div>
        <Button to="/app/talk" size="lg" icon="forum" className="w-full">{t('Message')}</Button>
      </Card>

      <Card as="section" className="col-span-12 lg:col-span-5 p-6 flex flex-col justify-between gap-5">
        {next ? (
          <>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-variant">{t('Your next circle')}</span>
                <span className="px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">{t('Going ✓')}</span>
              </div>
              <Link to={`/app/circles/${next.id}`} className="font-headline text-headline-md hover:text-primary">{next.title}</Link>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={cx('px-3.5 py-1 rounded-full font-label text-label-sm', topicOf(next.topic).chip)}>{topicOf(next.topic).label}</span>
                <span className="font-body text-body-sm text-on-surface-variant">{fmtWhen(next.start)}</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-outline-variant">
              <span className="flex items-center gap-2.5 font-label text-label-sm"><StaffAvatar person={staff.find((s) => s.id === next.hostId) || { name: next.hostName }} size="sm" />Hosted by {next.hostName?.split(' ')[0]}</span>
              <div className="flex flex-col items-end gap-0.5">
                <Button size="sm" disabled={!canJoinCircle(next, now)} to={canJoinCircle(next, now) ? `/app/circles/${next.id}/join` : undefined}>{t('Join')}</Button>
                {!canJoinCircle(next, now) && <span className="font-label text-label-sm text-on-surface-variant">{t('Opens 10 min before')}</span>}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-3 h-full">
            <span className="font-label text-label-sm text-on-surface-variant">{t('Your next circle')}</span>
            <h3 className="font-headline text-headline-md">No circle picked yet</h3>
            <p className="font-body text-body-sm text-on-surface-variant flex-1">Small groups with a counsellor, for teens your age. Speak up or just listen.</p>
            <Button to="/app/circles" variant="soft" icon="groups" className="self-start">Find a circle</Button>
          </div>
        )}
      </Card>

      <Card as="section" className="col-span-12 md:col-span-6 lg:col-span-4 p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-title-lg">{t('Upcoming circles')}</h3>
          <span className="px-3 py-1 rounded-full bg-primary-container font-label text-label-sm">{t('This week')}</span>
        </div>
        <ul className="flex flex-col gap-3">
          {others.length === 0 && <li className="font-body text-body-sm text-on-surface-variant">No other circles scheduled yet.</li>}
          {others.map((c) => (
            <li key={c.id}>
              <Link to={`/app/circles/${c.id}`} className="p-3 rounded-md bg-surface flex items-center justify-between gap-3 hover:bg-surface-container transition-colors">
                <span className="flex flex-col min-w-0">
                  <span className="font-label text-label-md truncate">{c.title}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">{fmtDay(c.start)} · {fmtTime(c.start)}</span>
                </span>
                <span className={cx('px-3 py-1 rounded-full font-label text-label-sm shrink-0', topicOf(c.topic).chip)}>{topicOf(c.topic).label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <section className="col-span-12 md:col-span-6 lg:col-span-3 bg-card-peach rounded-lg p-6 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-3">
          <h3 className="font-headline text-title-lg">{t('Small win today?')}</h3>
          <div className="flex items-center gap-2" role="radiogroup" aria-label="Pick an emoji">
            {['🌱', '☀️', '💛', '🎉'].map((e) => (
              <button key={e} type="button" role="radio" aria-checked={win.emoji === e} onClick={() => setWin((w) => ({ ...w, emoji: e }))}
                className={cx('w-9 h-9 rounded-full bg-surface-container-low text-lg flex items-center justify-center transition', win.emoji === e && 'ring-2 ring-primary')}>{e}</button>
            ))}
          </div>
          <textarea rows={3} value={win.text} onChange={(e) => setWin((w) => ({ ...w, text: e.target.value }))} placeholder="Finished my science notes!" maxLength={280}
            className="w-full rounded-md bg-surface-container-low border border-outline p-3 font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <Button onClick={saveMyWin}>{t('Save my win')}</Button>
      </section>
      {toast}
    </div>
  );
}

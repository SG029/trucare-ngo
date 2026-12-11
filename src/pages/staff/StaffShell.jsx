import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { setOnline, watchConcerns, watchHands, watchStaffChats, watchWaiting } from '../../lib/api';
import { StaffLayout } from '../../components/chrome';
import { Icon, StaffAvatar, Toggle } from '../../components/ui';

export function useStaffCounts() {
  const { orgId, member } = useSession();
  const waiting = useWatch((cb) => watchWaiting(orgId, cb), [orgId], []);
  const chats = useWatch((cb) => watchStaffChats(orgId, member.id, cb), [orgId, member.id], []);
  const hands = useWatch((cb) => watchHands(orgId, cb), [orgId], []);
  const concerns = useWatch((cb) => (member.role === 'safeguarding' ? watchConcerns(orgId, cb) : () => {}), [orgId, member.role], []);
  return {
    waiting, chats, hands,
    myHands: hands.filter((h) => h.hostId === member.id),
    concerns,
  };
}

export default function StaffShell() {
  const { member, orgId, org, signOut } = useSession();
  const nav = useNavigate();
  const c = useStaffCounts();
  const sg = member.role === 'safeguarding';

  // Mark online when the dashboard opens; offline when the tab closes
  useEffect(() => {
    if (!member.online) setOnline(orgId, member.id, true).catch(() => {});
    const off = () => { navigator.sendBeacon && setOnline(orgId, member.id, false).catch(() => {}); };
    window.addEventListener('pagehide', off);
    return () => window.removeEventListener('pagehide', off);
  }, []); // eslint-disable-line

  const items = [
    { to: '/staff', end: true, label: 'Waiting', icon: 'hourglass_top', badge: c.waiting.length },
    { to: '/staff/kids', label: 'My kids', icon: 'chat_bubble', badge: c.chats.filter((x) => x.unreadForStaff > 0).length },
    { to: '/staff/circles', label: 'Circles', icon: 'groups' },
    { to: '/staff/hands', label: 'Raised hands', icon: 'back_hand', badge: c.myHands.filter((h) => h.status === 'new').length },
    ...(sg ? [
      { to: '/staff/concerns', label: 'Concerns', icon: 'report', badge: c.concerns.filter((x) => x.status === 'new').length, danger: true },
      { to: '/staff/audit', label: 'Audit log', icon: 'history' },
    ] : []),
    { to: '/staff/availability', label: 'Availability', icon: 'calendar_month' },
    { to: '/staff/settings', label: 'Settings', icon: 'settings' },
  ];
  const footer = (
    <div className="bg-card-peach rounded-lg p-3 flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <StaffAvatar person={member} size="sm" />
        <div className="min-w-0 flex-1"><p className="font-label text-label-md truncate">{member.name}</p><p className="font-body text-label-sm text-on-surface-variant truncate">{sg ? 'Safeguarding lead' : org?.name}</p></div>
        <button type="button" onClick={() => signOut().then(() => nav('/login'))} className="w-8 h-8 rounded-full hover:bg-surface-container-low flex items-center justify-center" title="Log out" aria-label="Log out"><Icon name="logout" className="text-[18px]" /></button>
      </div>
      <div className="flex items-center justify-between bg-tertiary-container rounded-full pl-3 pr-1.5 py-1.5">
        <span className="flex items-center gap-1.5 font-label text-label-sm"><span className={`w-2 h-2 rounded-full ${member.online ? 'bg-tertiary' : 'bg-outline'}`} />{member.online ? 'Online' : 'Offline'}</span>
        <Toggle checked={!!member.online} onChange={(v) => setOnline(orgId, member.id, v)} label="Online status" />
      </div>
    </div>
  );
  return <StaffLayout nav={items} sub={sg ? 'Safeguarding' : 'Counsellor'} footer={footer} />;
}

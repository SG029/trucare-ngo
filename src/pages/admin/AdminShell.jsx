import { useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useWatch } from '../../lib/hooks';
import { watchDataRequests, watchMembers } from '../../lib/api';
import { StaffLayout } from '../../components/chrome';
import { Icon } from '../../components/ui';
import { initials } from '../../lib/util';

export default function AdminShell() {
  const { orgId, org, signOut } = useSession();
  const nav = useNavigate();
  const staff = useWatch((cb) => watchMembers(orgId, cb, ['counsellor', 'safeguarding']), [orgId], []);
  const reqs = useWatch((cb) => watchDataRequests(orgId, cb), [orgId], []);
  const items = [
    { to: '/admin', end: true, label: 'Overview', icon: 'space_dashboard' },
    { to: '/admin/counsellors', label: 'Counsellors', icon: 'badge', badge: staff.filter((s) => s.status === 'pending').length },
    { to: '/admin/codes', label: 'Invite codes', icon: 'qr_code_2' },
    { to: '/admin/circles', label: 'Circles', icon: 'groups' },
    { to: '/admin/consents', label: 'Consents & data', icon: 'verified_user', badge: reqs.filter((r) => r.status === 'submitted').length },
    { to: '/admin/settings', label: 'Settings', icon: 'settings' },
  ];
  const footer = (
    <div className="bg-card-peach rounded-lg p-3 flex items-center gap-3">
      <span className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center font-label text-label-md">{initials(org?.name || 'NGO')}</span>
      <div className="flex-1 min-w-0"><p className="font-label text-label-md truncate">{org?.name}</p><p className="font-body text-label-sm text-on-surface-variant">Programme Admin</p></div>
      <button type="button" onClick={() => signOut().then(() => nav('/login'))} className="w-8 h-8 rounded-full hover:bg-surface-container-low flex items-center justify-center" title="Log out" aria-label="Log out"><Icon name="logout" className="text-[18px]" /></button>
    </div>
  );
  return <StaffLayout nav={items} sub="NGO Admin" footer={footer} />;
}

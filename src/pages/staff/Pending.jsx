import { Navigate, useNavigate } from 'react-router-dom';
import { useSession, homeFor } from '../../lib/session';
import { Button, FullLoader } from '../../components/ui';
import { StaffSplit } from './CounsellorSignup';

export default function Pending() {
  const s = useSession();
  const nav = useNavigate();
  if (s.loading) return <FullLoader />;
  if (!s.member) return <Navigate to="/login" replace />;
  if (s.member.status === 'active') return <Navigate to={homeFor(s.member)} replace />;
  const inactive = s.member.status === 'inactive' || s.member.status === 'rejected';
  return (
    <StaffSplit>
      <div className="bg-surface-container-low rounded-lg border border-outline-variant shadow-lift p-8 flex flex-col items-center text-center gap-4">
        <img src="/img/envelope.webp" alt="" className="w-40 h-40 object-cover rounded-lg" />
        <h1 className="font-headline text-headline-md">{inactive ? 'Your profile isn’t active right now' : 'Your NGO admin is reviewing your profile.'}</h1>
        <p className="font-body text-body-md text-on-surface-variant">{inactive ? 'Please contact your NGO programme admin for help.' : 'You’ll be able to log in and support teens as soon as you’re approved. This page updates automatically.'}</p>
        <Button variant="secondary" onClick={() => s.signOut().then(() => nav('/'))}>Log out</Button>
      </div>
    </StaffSplit>
  );
}

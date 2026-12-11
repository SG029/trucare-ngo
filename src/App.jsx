import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useSession, homeFor } from './lib/session';
import { FullLoader } from './components/ui';
import { GetHelpModal, KidLayout } from './components/chrome';

import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Forgot from './pages/auth/Forgot';
import Join from './pages/auth/Join';
import JoinWaiting from './pages/auth/JoinWaiting';
import Unlock from './pages/auth/Unlock';
import Consent from './pages/guardian/Consent';
import GuardianData from './pages/guardian/GuardianData';
import { Privacy, Terms, ForNgos, About } from './pages/Info';

import Home from './pages/kid/Home';
import Talk from './pages/kid/Talk';
import Book from './pages/kid/Book';
import Circles from './pages/kid/Circles';
import CircleDetail from './pages/kid/CircleDetail';
import CirclePreJoin from './pages/kid/CirclePreJoin';
import CircleRoom from './pages/kid/CircleRoom';
import CircleAfter from './pages/kid/CircleAfter';
import Me from './pages/kid/Me';

import StaffShell from './pages/staff/StaffShell';
import Waiting from './pages/staff/Waiting';
import MyKids from './pages/staff/MyKids';
import MyCircles from './pages/staff/MyCircles';
import HostRoom from './pages/staff/HostRoom';
import RaisedHands from './pages/staff/RaisedHands';
import Availability from './pages/staff/Availability';
import StaffSettings from './pages/staff/StaffSettings';
import CounsellorSignup from './pages/staff/CounsellorSignup';
import Pending from './pages/staff/Pending';
import Concerns from './pages/staff/Concerns';
import ConcernDetail from './pages/staff/ConcernDetail';
import AuditLog from './pages/staff/AuditLog';

import AdminShell from './pages/admin/AdminShell';
import Overview from './pages/admin/Overview';
import Counsellors from './pages/admin/Counsellors';
import InviteCodes from './pages/admin/InviteCodes';
import AdminCircles from './pages/admin/AdminCircles';
import ScheduleCircle from './pages/admin/ScheduleCircle';
import Consents from './pages/admin/Consents';
import AdminSettings from './pages/admin/AdminSettings';

function Guard({ allow, children }) {
  const s = useSession();
  const loc = useLocation();
  if (s.loading) return <FullLoader />;
  if (!s.user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  const m = s.member;
  if (!m) return <Navigate to="/login" replace />;
  if (allow === 'kid') {
    if (m.role !== 'kid') return <Navigate to={homeFor(m)} replace />;
    if (s.locked) return <Navigate to="/unlock" replace />;
    if (m.status !== 'active') return <AccountClosed />;
    if (m.consentStatus !== 'approved') return <Navigate to="/join/waiting" replace />;
  }
  if (allow === 'staff' && !(['counsellor', 'safeguarding'].includes(m.role) && m.status === 'active')) return <Navigate to={homeFor(m)} replace />;
  if (allow === 'safeguarding' && m.role !== 'safeguarding') return <Navigate to={homeFor(m)} replace />;
  if (allow === 'admin' && m.role !== 'admin') return <Navigate to={homeFor(m)} replace />;
  return children;
}

function AccountClosed() {
  const s = useSession();
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md bg-surface-container-low rounded-lg border border-outline-variant shadow-lift p-8 text-center flex flex-col gap-4">
        <h1 className="font-headline text-headline-md">This account is being closed</h1>
        <p className="font-body text-body-md text-on-surface-variant">Your guardian asked for this account to be deleted. If that’s a mistake, talk to your NGO field worker. Helplines are always free: 1098, 14416, 112.</p>
        <button type="button" onClick={() => s.signOut()} className="self-center px-5 py-2.5 rounded-full bg-primary font-label text-label-lg">Log out</button>
      </div>
    </div>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/join" element={<Join />} />
        <Route path="/join/waiting" element={<JoinWaiting />} />
        <Route path="/unlock" element={<Unlock />} />
        <Route path="/consent/:token" element={<Consent />} />
        <Route path="/guardian" element={<GuardianData />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/for-ngos" element={<ForNgos />} />
        <Route path="/about" element={<About />} />

        <Route path="/app" element={<Guard allow="kid"><KidLayout /></Guard>}>
          <Route index element={<Home />} />
          <Route path="talk" element={<Talk />} />
          <Route path="talk/book" element={<Book />} />
          <Route path="circles" element={<Circles />} />
          <Route path="circles/:id" element={<CircleDetail />} />
          <Route path="circles/:id/join" element={<CirclePreJoin />} />
          <Route path="circles/:id/room" element={<CircleRoom />} />
          <Route path="circles/:id/after" element={<CircleAfter />} />
          <Route path="me" element={<Me />} />
        </Route>

        <Route path="/staff/signup" element={<CounsellorSignup />} />
        <Route path="/staff/pending" element={<Pending />} />
        <Route path="/staff" element={<Guard allow="staff"><StaffShell /></Guard>}>
          <Route index element={<Waiting />} />
          <Route path="kids" element={<MyKids />} />
          <Route path="kids/:kidId" element={<MyKids />} />
          <Route path="circles" element={<MyCircles />} />
          <Route path="circles/:id/host" element={<HostRoom />} />
          <Route path="hands" element={<RaisedHands />} />
          <Route path="availability" element={<Availability />} />
          <Route path="settings" element={<StaffSettings />} />
          <Route path="concerns" element={<Guard allow="safeguarding"><Concerns /></Guard>} />
          <Route path="concerns/:id" element={<Guard allow="safeguarding"><ConcernDetail /></Guard>} />
          <Route path="audit" element={<Guard allow="safeguarding"><AuditLog /></Guard>} />
        </Route>

        <Route path="/admin" element={<Guard allow="admin"><AdminShell /></Guard>}>
          <Route index element={<Overview />} />
          <Route path="counsellors" element={<Counsellors />} />
          <Route path="codes" element={<InviteCodes />} />
          <Route path="circles" element={<AdminCircles />} />
          <Route path="circles/new" element={<ScheduleCircle />} />
          <Route path="consents" element={<Consents />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GetHelpModal />
    </>
  );
}

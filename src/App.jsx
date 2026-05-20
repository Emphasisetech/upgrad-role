import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './auth/RequireAuth';
import { useAuth } from './auth/AuthProvider';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import DashboardHome from './pages/dashboard/DashboardHome';
import ResumePage from './pages/dashboard/ResumePage';
import JobsPage from './pages/dashboard/JobsPage';
import AppliedPage from './pages/dashboard/AppliedPage';
import InterviewPage from './pages/dashboard/InterviewPage';
import MentorPage from './pages/dashboard/MentorPage';
import MicroLessonsPage from './pages/dashboard/MicroLessonsPage';
import BenchmarkPage from './pages/dashboard/BenchmarkPage';
import AdminJobsPage from './pages/dashboard/AdminJobsPage';

export default function App() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="page-center">
        <div className="card auth-card">
          <div className="auth-title">Loading…</div>
          <div className="auth-sub">Restoring your session</div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={user ? <Navigate to="/dashboard" replace /> : <Landing />}
      />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="resume" element={<ResumePage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="applied" element={<AppliedPage />} />
          <Route path="interview" element={<InterviewPage />} />
          <Route path="mentor" element={<MentorPage />} />
          <Route path="micro-lessons" element={<MicroLessonsPage />} />
          <Route path="benchmark" element={<BenchmarkPage />} />
          <Route path="admin/jobs" element={<AdminJobsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../auth/AuthProvider';
import { fetchProfile } from '../../lib/data';

function SideLink({ to, icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `dash-side-item ${isActive ? 'active' : ''}`}
    >
      <span className="dash-side-ico" aria-hidden="true">
        {icon}
      </span>
      <span className="dash-side-label">{label}</span>
    </NavLink>
  );
}

export default function DashboardLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!user) return;
      const p = await fetchProfile(user.id);
      if (!mounted) return;
      setIsAdmin(!!p?.is_admin);
    }
    load();
    return () => {
      mounted = false;
    };
  }, [user]);

  async function logout() {
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  }

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')?.[0] || 'User';

  return (
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div className="dash-side-brand">
          <div className="dash-side-dot" />
        </div>

        <nav className="dash-nav">
          <SideLink to="/dashboard" end icon="🏠" label="Dashboard" />
          <SideLink to="/dashboard/resume" icon="📄" label="Resume" />
          <SideLink to="/dashboard/jobs" icon="🧭" label="Find Jobs" />
          <SideLink to="/dashboard/applied" icon="✅" label="Applied" />
          <SideLink to="/dashboard/interview" icon="🎤" label="Interview" />
          <SideLink to="/dashboard/mentor" icon="🤖" label="AI Mentor" />
          <div className="dash-nav-sep" />
          <SideLink to="/dashboard/micro-lessons" icon="📚" label="Micro-Lessons" />
          <SideLink to="/dashboard/benchmark" icon="📈" label="Benchmark" />
          {isAdmin ? (
            <>
              <div className="dash-nav-sep" />
              <SideLink to="/dashboard/admin/jobs" icon="🛠" label="Admin Jobs" />
            </>
          ) : null}
        </nav>
      </aside>

      <main className="dash-main">
        <header className="dash-topbar">
          <div>
            <div className="dash-h1">AI Career Dashboard</div>
            <div className="dash-h2">Here is your daily activities and job alert</div>
          </div>

          <div className="dash-profile">
            <div className="dash-pill">{displayName}</div>
            <button className="dash-pill-btn" onClick={logout} title="Logout">
              Logout
            </button>
          </div>
        </header>

        <Outlet />

        <footer className="dash-footnote">
          Signed in as <strong>{user?.email}</strong>
        </footer>
      </main>
    </div>
  );
}


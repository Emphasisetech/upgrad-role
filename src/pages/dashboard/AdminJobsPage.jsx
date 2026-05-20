import { useEffect, useState } from 'react';
import SimplePage from './SimplePage';
import { createJob, deleteJob, fetchLatestJobs, fetchProfile } from '../../lib/data';
import { useAuth } from '../../auth/AuthProvider';

export default function AdminJobsPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');

  const [jobs, setJobs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      const p = await fetchProfile(user.id);
      const j = await fetchLatestJobs(50);
      if (!mounted) return;
      setProfile(p);
      setJobs(j);
    }
    load();
    return () => {
      mounted = false;
    };
  }, [user.id]);

  const isAdmin = !!profile?.is_admin;

  async function onCreate(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await createJob({ title: title.trim(), company: company.trim(), location, salary });
      const j = await fetchLatestJobs(50);
      setJobs(j);
      setTitle('');
      setCompany('');
      setLocation('');
      setSalary('');
      setInfo('Job added.');
    } catch (err) {
      setError(err?.message ?? 'Failed to add job');
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id) {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await deleteJob(id);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      setInfo('Job deleted.');
    } catch (err) {
      setError(err?.message ?? 'Delete failed');
    } finally {
      setBusy(false);
    }
  }

  if (profile && !isAdmin) {
    return (
      <SimplePage
        title="Admin • Jobs"
        subtitle="You are not an admin. Set profiles.is_admin = true for your user in Supabase."
      />
    );
  }

  return (
    <SimplePage title="Admin • Jobs" subtitle="Add job alerts shown across the app.">
      {error ? <div className="auth-error">{error}</div> : null}
      {info ? <div className="auth-info">{info}</div> : null}

      <form className="auth-form" onSubmit={onCreate}>
        <label className="auth-label">
          Job title
          <input
            className="auth-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Lead React Developer"
            required
          />
        </label>

        <label className="auth-label">
          Company
          <input
            className="auth-input"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Inc"
            required
          />
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label className="auth-label">
            Location
            <input
              className="auth-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Mohali"
            />
          </label>
          <label className="auth-label">
            Salary
            <input
              className="auth-input"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="10 LPA"
            />
          </label>
        </div>

        <button className="auth-btn" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Add Job'}
        </button>
      </form>

      <div style={{ marginTop: 18 }}>
        <div className="dash-section-title">Latest jobs</div>
        <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
          {jobs.map((j) => (
            <div key={j.id} className="dash-job" style={{ minWidth: 'unset' }}>
              <div className="dash-job-badge">{(j.company?.[0] || 'J').toUpperCase()}</div>
              <div className="dash-job-text" style={{ flex: 1 }}>
                <div className="dash-job-title" style={{ maxWidth: 'unset' }}>
                  {j.title}
                </div>
                <div className="dash-job-sub">
                  {j.company}
                  {j.location ? ` • ${j.location}` : ''}
                  {j.salary ? ` • ${j.salary}` : ''}
                </div>
              </div>
              <button
                className="dash-job-open"
                onClick={() => onDelete(j.id)}
                title="Delete"
                disabled={busy}
              >
                🗑
              </button>
            </div>
          ))}
        </div>
      </div>
    </SimplePage>
  );
}


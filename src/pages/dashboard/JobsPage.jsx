import { useEffect, useMemo, useState } from 'react';
import { applyToJob, fetchLatestJobs } from '../../lib/data';
import { useAuth } from '../../auth/AuthProvider';

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const j = await fetchLatestJobs(50);
        if (!mounted) return;
        setJobs(j);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message ?? 'Failed to load jobs');
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function onApply(jobId) {
    setError('');
    try {
      await applyToJob({ userId: user.id, jobId });
    } catch (err) {
      setError(err?.message ?? 'Apply failed');
    }
  }

  const filtered = useMemo(() => {
    if (!query.trim()) return jobs;
    const q = query.toLowerCase();
    return jobs.filter(
      (j) =>
        j.title?.toLowerCase().includes(q) ||
        j.company?.toLowerCase().includes(q) ||
        j.location?.toLowerCase().includes(q)
    );
  }, [jobs, query]);

  return (
    <section className="route-page jobs-page">
      <div className="jobs-layout">
        <aside className="jobs-filter">
          <div className="jobs-filter-head">
            <h3>Select Filter</h3>
            <button>Clear all</button>
          </div>

          <label className="auth-label">
            Search
            <input
              className="auth-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Role, company, location..."
            />
          </label>
          <button className="route-btn ghost" style={{ width: '100%' }}>
            Select Current Location
          </button>
        </aside>

        <div className="jobs-main">
          <div className="route-head">
            <h2>{filtered.length} Jobs Found</h2>
            <div className="route-actions">
              <button className="route-btn ghost">Sort: Newest</button>
              <button className="route-btn orange">Invite</button>
            </div>
          </div>

      {error ? <div className="auth-error">{error}</div> : null}

      {loading ? (
        <div className="dash-section-sub">Loading jobs…</div>
      ) : filtered.length ? (
        <div className="jobs-grid">
          {filtered.map((j) => (
            <article key={j.id} className="job-tile">
              <div className="job-tile-top">
                <div className="dash-job-badge">{(j.company?.[0] || 'J').toUpperCase()}</div>
                <div className="dash-job-text">
                  <div className="dash-job-title" style={{ maxWidth: '260px' }}>
                  {j.title}
                </div>
                  <div className="dash-job-sub">{j.company}</div>
                </div>
                <button className="dash-job-open" onClick={() => onApply(j.id)} title="Apply">
                  ↗
                </button>
              </div>
              <div className="job-tile-meta">
                <div>
                  <span>Job Type</span>
                  <strong>Full-time</strong>
                </div>
                <div>
                  <span>Location</span>
                  <strong>{j.location || 'Not specified'}</strong>
                </div>
                <div>
                  <span>Salary</span>
                  <strong>{j.salary || 'Negotiable'}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="dash-section-sub">
          No jobs found. Insert rows into the `jobs` table.
        </div>
      )}
        </div>
      </div>
    </section>
  );
}


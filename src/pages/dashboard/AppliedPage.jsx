import { useEffect, useState } from 'react';
import { fetchAppliedJobs } from '../../lib/data';
import { useAuth } from '../../auth/AuthProvider';

export default function AppliedPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const rows = await fetchAppliedJobs(user.id);
        if (!mounted) return;
        setItems(rows);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message ?? 'Failed to load applied jobs');
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [user.id]);

  return (
    <section className="route-page">
      <div className="route-head">
        <h2>Applied Jobs ({items.length})</h2>
      </div>
      {error ? <div className="auth-error">{error}</div> : null}
      {loading ? (
        <div className="dash-section-sub">Loading…</div>
      ) : items.length ? (
        <div className="applied-grid">
          {items.map((row) => (
            <article key={row.id} className="applied-card">
              <div className="dash-job-badge">
                {(row.job?.company?.[0] || 'J').toUpperCase()}
              </div>
              <div className="dash-job-text" style={{ flex: 1 }}>
                <div className="dash-job-title" style={{ maxWidth: 'unset' }}>
                  {row.job?.title ?? 'Job'}
                </div>
                <div className="dash-job-sub">
                  {row.job?.company ?? ''} • {row.status}
                </div>
                <div className="applied-date">
                  Applied on {new Date(row.created_at).toLocaleDateString()}
                </div>
              </div>
              <button className="dash-job-open">↗</button>
            </article>
          ))}
        </div>
      ) : (
        <div className="dash-section-sub">No applications yet.</div>
      )}
    </section>
  );
}


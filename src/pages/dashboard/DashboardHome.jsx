import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/AuthProvider';
import { askMentorAndStore, fetchLatestJobs, fetchProfile, ensureProfile } from '../../lib/data';

export default function DashboardHome() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [agentReply, setAgentReply] = useState('');
  const [error, setError] = useState('');

  const displayName = useMemo(() => {
    return (
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      user?.email?.split('@')?.[0] ||
      'User'
    );
  }, [profile, user]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!user) return;
      setLoading(true);
      try {
        await ensureProfile(user);
        const [p, j] = await Promise.all([fetchProfile(user.id), fetchLatestJobs(6)]);
        if (!mounted) return;
        setProfile(p);
        setJobs(j);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [user]);

  async function runMentor(e) {
    e.preventDefault();
    setError('');
    setAgentReply('');
    if (!prompt.trim()) return;

    setBusy(true);
    try {
      const reply = await askMentorAndStore({
        userId: user.id,
        message: prompt.trim(),
      });
      setAgentReply(reply);
      setPrompt('');
    } catch (err) {
      setError(err?.message ?? 'AI mentor failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading && !profile) {
    return (
      <div className="dash-card">
        <div className="dash-section-title">Loading…</div>
        <div className="dash-section-sub">Fetching your dashboard data</div>
      </div>
    );
  }

  const profileViews = profile?.profile_views ?? 0;
  const nrScore = profile?.nr_score ?? 0;
  const jobsApplied = profile?.jobs_applied ?? 0;

  return (
    <>
      <section className="dash-grid">
        <div className="dash-card dash-kpi">
          <div className="dash-card-head">
            <div className="dash-chip">↗</div>
            <div className="dash-muted">Profile Views</div>
          </div>
          <div className="dash-kpi-value">{profileViews}</div>
        </div>

        <div className="dash-card dash-score">
          <div className="dash-card-head">
            <div className="dash-chip">✨</div>
            <div className="dash-muted">NR Score (Beta)</div>
          </div>
          <ScoreRing value={nrScore || 81} />
        </div>

        <div className="dash-card dash-kpi">
          <div className="dash-card-head">
            <div className="dash-chip">📨</div>
            <div className="dash-muted">Job Applied</div>
          </div>
          <div className="dash-kpi-value">{jobsApplied}</div>
        </div>

        <div className="dash-card dash-upgrade">
          <div className="dash-up-ico">👑</div>
          <div className="dash-up-title">Go Pro. Get Hired Faster.</div>
          <div className="dash-up-sub">
            Access advanced tools and insights to land your dream job.
          </div>
          <button className="dash-up-btn">Upgrade</button>
        </div>

        <div className="dash-card dash-hero">
          <div className="dash-hero-inner">
            <div className="dash-hero-title">AI Mock Interview</div>
            <div className="dash-hero-sub">
              Practice real interview questions with AI and get feedback that makes you
              shine.
            </div>
            <button className="dash-hero-btn">Start Practice ↗</button>
          </div>
        </div>

        <div className="dash-card dash-lessons">
          <div className="dash-section-head">
            <div className="dash-section-title">Micro lessons</div>
            <div className="dash-section-sub">Short bites to level up fast</div>
          </div>
          <div className="dash-carousel">
            <LessonCard title="Prompt Engineering" meta="15" tone="blue" />
            <LessonCard title="AI Tools for Different Domains" meta="4" tone="purple" />
            <LessonCard title="How to prepare for an interview" meta="3" tone="gray" />
          </div>
        </div>

        <div className="dash-card dash-mentor">
          <div className="dash-section-head">
            <div className="dash-section-title">Meet Your AI Career Mentor.</div>
            <div className="dash-section-sub">
              Welcome, {displayName}. Ask questions about resume, jobs, and interviews.
            </div>
          </div>

          <form className="dash-agent" onSubmit={runMentor}>
            <textarea
              className="dash-agent-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask AI Mentor…"
              rows={3}
            />
            <button className="dash-agent-btn" type="submit" disabled={busy}>
              {busy ? 'Thinking…' : 'Ask AI Mentor'}
            </button>
          </form>

          {error ? <div className="auth-error">{error}</div> : null}
          {agentReply ? (
            <div className="dash-agent-reply">
              <div className="dash-agent-reply-title">Reply</div>
              <div className="dash-agent-reply-body">{agentReply}</div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="dash-jobs">
        <div className="dash-section-title">Latest Job Alert</div>
        <div className="dash-job-row">
          {jobs.length ? (
            jobs.map((j) => (
              <JobPill
                key={j.id}
                initials={getInitials(j.company)}
                title={j.title}
                company={j.company}
              />
            ))
          ) : (
            <div className="dash-section-sub">No jobs yet. Add rows in `jobs` table.</div>
          )}
        </div>
      </section>
    </>
  );
}

function getInitials(company = '') {
  const parts = company.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'J';
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

function ScoreRing({ value }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  const deg = safe * 3.6;
  return (
    <div className="dash-ring">
      <div
        className="dash-ring-circle"
        style={{
          background: `conic-gradient(var(--green) ${deg}deg, rgba(255,255,255,0.10) 0deg)`,
        }}
      />
      <div className="dash-ring-center">
        <div className="dash-ring-value">{safe}%</div>
      </div>
    </div>
  );
}

function LessonCard({ title, meta, tone }) {
  return (
    <div className={`dash-lesson ${tone}`}>
      <div className="dash-lesson-thumb" />
      <div className="dash-lesson-title">{title}</div>
      <div className="dash-lesson-meta">
        <span>⏱</span> {meta}
      </div>
    </div>
  );
}

function JobPill({ initials, title, company }) {
  return (
    <div className="dash-job">
      <div className="dash-job-badge">{initials}</div>
      <div className="dash-job-text">
        <div className="dash-job-title">{title}</div>
        <div className="dash-job-sub">{company}</div>
      </div>
      <button className="dash-job-open" title="Open">
        ↗
      </button>
    </div>
  );
}


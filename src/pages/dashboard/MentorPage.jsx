import { useEffect, useState } from 'react';
import {
  askMentorAndStore,
  fetchMentorHistory,
  fetchRecentMentorQuestions,
} from '../../lib/data';
import { useAuth } from '../../auth/AuthProvider';

export default function MentorPage() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [recentQuestions, setRecentQuestions] = useState([]);

  const suggestionQuestions = [
    'I am not sure what to do next, can you help?',
    'Which job titles should I apply for?',
    'What roles match my skills but I have not considered?',
    'I feel lost in my career. Where do I start?',
    'Which career path suits me best?',
  ];

  useEffect(() => {
    let mounted = true;
    async function load() {
      const [history, recents] = await Promise.all([
        fetchMentorHistory({ userId: user.id, limit: 20 }),
        fetchRecentMentorQuestions({ userId: user.id, limit: 10 }),
      ]);
      if (!mounted) return;
      setMessages(history);
      setRecentQuestions(recents);
    }
    load();
    return () => {
      mounted = false;
    };
  }, [user.id]);

  async function askQuestion(rawQuestion) {
    const question = rawQuestion.trim();
    setError('');
    if (!question) return;
    setBusy(true);
    try {
      await askMentorAndStore({ userId: user.id, message: question });
      const [history, recents] = await Promise.all([
        fetchMentorHistory({ userId: user.id, limit: 20 }),
        fetchRecentMentorQuestions({ userId: user.id, limit: 10 }),
      ]);
      setMessages(history);
      setRecentQuestions(recents);
      setPrompt('');
    } catch (err) {
      setError(err?.message ?? 'Mentor failed');
    } finally {
      setBusy(false);
    }
  }

  async function onAsk(e) {
    e.preventDefault();
    await askQuestion(prompt);
  }

  function onNewChat() {
    setPrompt('');
    setError('');
  }

  return (
    <section className="route-page mentor-page">
      <div className="mentor-layout">
        <aside className="mentor-left">
          <button className="route-btn ghost" style={{ width: '100%' }} onClick={onNewChat}>
            New Chat
          </button>
          <h4>Recent</h4>
          <div className="mentor-recent">
            {recentQuestions.length ? (
              recentQuestions.map((q) => (
                <button
                  key={q.id}
                  className="mentor-recent-item"
                  onClick={() => askQuestion(q.content)}
                  disabled={busy}
                  title={q.content}
                >
                  {q.content}
                </button>
              ))
            ) : (
              <div className="dash-section-sub">No recent chats yet.</div>
            )}
          </div>
        </aside>

        <div className="mentor-main">
          <div className="mentor-head">
            <div className="mentor-orb" />
            <h2>Good to see you</h2>
            <p>Think of NR AI Mentor as your personal career coach.</p>
          </div>

          <div className="mentor-bubbles">
            {suggestionQuestions.map((q) => (
              <button key={q} onClick={() => askQuestion(q)} disabled={busy}>
                {q}
              </button>
            ))}
          </div>

      {error ? <div className="auth-error">{error}</div> : null}

      <form className="dash-agent" onSubmit={onAsk}>
        <textarea
          className="dash-agent-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask AI Mentor…"
          rows={3}
        />
        <button className="dash-agent-btn" type="submit" disabled={busy}>
          {busy ? 'Thinking…' : 'Ask'}
        </button>
      </form>

      <div style={{ marginTop: 14, display: 'grid', gap: 10, maxHeight: 340, overflow: 'auto' }}>
        {messages.length ? (
          messages.map((m) => (
            <div
              key={m.id}
              className="dash-card"
              style={{
                padding: 12,
                background:
                  m.role === 'user'
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(34,197,94,0.08)',
              }}
            >
              <div className="dash-muted" style={{ marginBottom: 6 }}>
                {m.role === 'user' ? 'You' : 'Mentor'}
              </div>
              <div className="dash-agent-reply-body">{m.content}</div>
            </div>
          ))
        ) : (
          <div className="dash-section-sub">No messages yet.</div>
        )}
      </div>
        </div>
      </div>
    </section>
  );
}


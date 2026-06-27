import { useEffect, useState } from 'react';
import {
  askMentorAndStore,
  fetchMentorHistory,
  fetchMentorThreads,
  fetchRecentMentorQuestions,
  createMentorThread,
} from '../../lib/data';
import { useAuth } from '../../auth/AuthProvider';

export default function MentorPage() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [recentQuestions, setRecentQuestions] = useState([]);
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);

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
      const loadedThreads = await fetchMentorThreads({ userId: user.id, limit: 20 });
      const defaultThreadId = loadedThreads[0]?.id ?? null;
      const [history, recents] = await Promise.all([
        fetchMentorHistory({ userId: user.id, threadId: defaultThreadId, limit: 20 }),
        fetchRecentMentorQuestions({ userId: user.id, threadId: defaultThreadId, limit: 10 }),
      ]);
      if (!mounted) return;
      setThreads(loadedThreads);
      setActiveThreadId(defaultThreadId);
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
      const threadId = activeThreadId;
      await askMentorAndStore({ userId: user.id, message: question, threadId });
      const reloadedThreads = await fetchMentorThreads({ userId: user.id, limit: 20 });
      const selectedThreadId = threadId ?? reloadedThreads[0]?.id ?? null;
      const [history, recents] = await Promise.all([
        fetchMentorHistory({ userId: user.id, threadId: selectedThreadId, limit: 20 }),
        fetchRecentMentorQuestions({ userId: user.id, threadId: selectedThreadId, limit: 10 }),
      ]);
      setThreads(reloadedThreads);
      setActiveThreadId(selectedThreadId);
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

  async function onNewChat() {
    setPrompt('');
    setError('');
    try {
      const thread = await createMentorThread({ userId: user.id, title: 'New chat' });
      const reloadedThreads = await fetchMentorThreads({ userId: user.id, limit: 20 });
      setThreads(reloadedThreads);
      setActiveThreadId(thread.id);
      setMessages([]);
      setRecentQuestions([]);
    } catch (err) {
      setError(err?.message ?? 'Failed to create chat');
    }
  }

  async function openThread(threadId) {
    setActiveThreadId(threadId);
    setError('');
    const [history, recents] = await Promise.all([
      fetchMentorHistory({ userId: user.id, threadId, limit: 20 }),
      fetchRecentMentorQuestions({ userId: user.id, threadId, limit: 10 }),
    ]);
    setMessages(history);
    setRecentQuestions(recents);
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
            {threads.length ? (
              threads.map((t) => (
                <button
                  key={t.id}
                  className={`mentor-recent-item ${activeThreadId === t.id ? 'active' : ''}`}
                  onClick={() => openThread(t.id)}
                  disabled={busy}
                  title={t.title}
                >
                  {t.title}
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

      {recentQuestions.length ? (
        <div className="mentor-bubbles" style={{ marginBottom: 12 }}>
          {recentQuestions.slice(0, 5).map((q) => (
            <button key={q.id} onClick={() => askQuestion(q.content)} disabled={busy}>
              {q.content}
            </button>
          ))}
        </div>
      ) : null}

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


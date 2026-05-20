export default function MicroLessonsPage() {
  const lessons = [
    { title: 'Prompt Engineering', text: 'Prompt engineering is the skill of ...', time: 15, tone: 'blue' },
    { title: 'AI Tools for Different Domains', text: 'Explore tools across workflows...', time: 4, tone: 'purple' },
    { title: 'How to prepare for an interview', text: 'Step-by-step preparation framework', time: 3, tone: 'gray' },
  ];
  return (
    <section className="route-page micro-page">
      <div className="micro-panel">
        <h2>Micro Lessons</h2>
        <p>Micro Learning Made Simple Anytime, Anywhere.</p>
        <div className="micro-filters">
          <button className="route-btn ghost">All Categories</button>
          <button className="route-btn ghost">English</button>
        </div>
        <div className="micro-cards">
          {lessons.map((l) => (
            <article key={l.title} className={`dash-lesson ${l.tone}`}>
              <div className="dash-lesson-thumb" />
              <div className="dash-lesson-title">{l.title}</div>
              <p className="dash-job-sub">{l.text}</p>
              <div className="dash-lesson-meta">
                <span>⏱</span> {l.time}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}


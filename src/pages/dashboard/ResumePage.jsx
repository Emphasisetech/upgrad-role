export default function ResumePage() {
  const items = [
    { name: 'NightDev-FullStack', date: 'Mar 15, 2026', score: '81/100', views: 4, role: 'Full Stack D..' },
    { name: 'Vivek-Singh-Software-Qa', date: 'May 13, 2026', score: '80/100', views: 0, role: 'Sr. Test Engi..' },
    { name: '1773745152873_MERN', date: 'Mar 17, 2026', score: '69/100', views: 0, role: 'Software En..' },
    { name: 'Michele-Lopez-2026', date: 'Mar 5, 2026', score: '0/100', views: 0, role: 'Not specified' },
    { name: '1761830322447_dian', date: 'Oct 30, 2025', score: '74/100', views: 0, role: 'Office Mana..' },
    { name: '1761829580936_Resume', date: 'Oct 30, 2025', score: '77/100', views: 1, role: 'Frontend De..' },
    { name: 'Fashion-Designer-2025', date: 'Sep 15, 2025', score: '84/100', views: 2, role: 'Senior Fashi..' },
    { name: '1757937428736_Cape', date: 'Sep 15, 2025', score: '66/100', views: 21, role: 'Senior Fashi..' },
  ];

  return (
    <section className="route-page">
      <div className="route-head">
        <h2>My Resumes</h2>
        <div className="route-actions">
          <button className="route-btn orange">Invite</button>
          <button className="route-btn ghost">Add Resume</button>
          <button className="route-btn ghost">Grid</button>
          <button className="route-btn green">Job-Tailored</button>
        </div>
      </div>

      <div className="resume-grid">
        {items.map((item) => (
          <article key={item.name} className="resume-card">
            <div className="resume-pill">Published</div>
            <h3>{item.name}</h3>
            <p>Uploaded • {item.date}</p>
            <div className="resume-meta">
              <div>
                <span>Job Role</span>
                <strong>{item.role}</strong>
              </div>
              <div>
                <span>NR Score</span>
                <strong>{item.score} (Beta)</strong>
              </div>
              <div>
                <span>Views</span>
                <strong>{item.views}</strong>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}


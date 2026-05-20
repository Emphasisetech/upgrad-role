export default function BenchmarkPage() {
  return (
    <section className="route-page benchmark-page">
      <div className="route-head">
        <h2>Full Stack Developer</h2>
      </div>

      <div className="benchmark-filters">
        <button className="route-btn ghost">All Filters</button>
        <button className="route-btn ghost">Payal Tehsil</button>
        <button className="route-btn ghost">Senior (5-10 years)</button>
      </div>

      <div className="benchmark-grid">
        <article className="dash-card bench-stat">
          <h3>Salary Insights</h3>
          <div className="bench-gauge">Below Average</div>
          <div className="bench-mini-grid">
            <div><span>My Salary</span><strong>₹5.6 LPA</strong></div>
            <div><span>Average Salary</span><strong>₹10.0 LPA</strong></div>
            <div><span>Salary Range</span><strong>₹7.5L - ₹12.5L</strong></div>
            <div><span>Top Cities</span><strong>Bangalore, Pune</strong></div>
          </div>
        </article>

        <article className="dash-card bench-chart">
          <h3>Your Salary Growth Next Year</h3>
          <div className="bench-lines" />
        </article>

        <article className="dash-card">
          <h3>Strong Hiring Trend</h3>
          <div className="bench-tags">
            {['React JS', 'Node.js', 'AWS', 'Microservices', 'Docker', 'Kubernetes'].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </article>

        <article className="dash-card">
          <h3>Company Comparison</h3>
          <div className="bench-table">
            <div><span>TCS</span><strong>₹9.0 L</strong></div>
            <div><span>Wipro</span><strong>₹8.5 L</strong></div>
            <div><span>Infosys</span><strong>₹9.3 L</strong></div>
            <div><span>Tech Mahindra</span><strong>₹8.8 L</strong></div>
          </div>
        </article>

        <article className="dash-card">
          <h3>AI Insights For This Role</h3>
          <ul className="bench-notes">
            <li>Average salary is around ₹10.0 LPA in this region.</li>
            <li>Cloud and microservices skills can significantly increase salary.</li>
            <li>Top cities for growth remain Bangalore, Hyderabad, and Pune.</li>
          </ul>
        </article>
      </div>
    </section>
  );
}


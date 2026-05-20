export default function InterviewPage() {
  return (
    <section className="route-page interview-page">
      <div className="interview-hero">
        <div className="interview-icon">✳</div>
        <h2>Mock Interview With AI</h2>
        <p>
          Elevate your interview skills with AI mock sessions, instant feedback, and
          role-specific questions to transform weaknesses into strengths.
        </p>
      </div>

      <div className="interview-grid">
        <article className="interview-card">
          <div className="dash-chip">🎙</div>
          <h3>Voice-Based AI Interview</h3>
          <p>
            Simulate a real interview. Speak your answers and get instant feedback on
            communication and confidence.
          </p>
        </article>
        <article className="interview-card">
          <div className="dash-chip">✅</div>
          <h3>MCQ Interview Practice</h3>
          <p>
            Test your knowledge with role-specific multiple-choice questions and weak
            area analysis.
          </p>
        </article>
      </div>
    </section>
  );
}


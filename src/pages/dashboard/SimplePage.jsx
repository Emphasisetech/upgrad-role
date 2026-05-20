export default function SimplePage({ title, subtitle, children }) {
  return (
    <div className="dash-card">
      <div className="dash-section-title">{title}</div>
      {subtitle ? <div className="dash-section-sub">{subtitle}</div> : null}
      {children ? <div style={{ marginTop: 14 }}>{children}</div> : null}
    </div>
  );
}


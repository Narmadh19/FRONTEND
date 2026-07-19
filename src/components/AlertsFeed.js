const SEVERITY_COLOR = {
  LOW: '#1f8a55',
  MEDIUM: '#b8790a',
  HIGH: '#c1502e',
  CRITICAL: '#b3261e',
};

// TrendAlertDTO has no severity field — derive a color band from magnitude of change instead
function changeColor(percentChange) {
  const abs = Math.abs(percentChange);
  if (abs >= 200) return SEVERITY_COLOR.CRITICAL;
  if (abs >= 100) return SEVERITY_COLOR.HIGH;
  if (abs >= 50) return SEVERITY_COLOR.MEDIUM;
  return SEVERITY_COLOR.LOW;
}

export default function AlertsFeed({ alerts, loading, error }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Trend Alerts</h2>
        <span className="count">{alerts.length}</span>
      </div>

      {loading && <p className="empty-state">Loading alerts…</p>}
      {error && <div className="error-state">{error}</div>}
      {!loading && !error && alerts.length === 0 && (
        <p className="empty-state">No anomalies detected. All districts within baseline.</p>
      )}

      <div style={{ position: 'relative', paddingLeft: 18 }}>
        {!loading && !error && alerts.length > 0 && (
          <div
            style={{
              position: 'absolute', left: 5, top: 6, bottom: 6, width: 1,
              background: 'var(--border)',
            }}
          />
        )}

        {alerts.map((alert, i) => {
          const color = changeColor(alert.percentChange);
          return (
            <div key={i} style={{ position: 'relative', marginBottom: 22 }}>
              <span
                style={{
                  position: 'absolute', left: -18, top: 4, width: 9, height: 9,
                  borderRadius: '50%', background: color,
                  boxShadow: `0 0 0 3px ${color}22`,
                }}
              />
              <div
                style={{
                  background: 'var(--panel)', border: '1px solid var(--border)',
                  borderRadius: 6, padding: '12px 14px',
                  boxShadow: '0 1px 2px rgba(26,41,66,0.04)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
                    {alert.district} · {alert.category}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600, color }}>
                    {alert.percentChange > 0 ? '+' : ''}{alert.percentChange}%
                  </span>
                </div>

                <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.4 }}>
                  {alert.message}
                </p>

                {alert.suggestedAction && (
                  <p style={{
                    margin: 0, fontSize: 12, color: 'var(--text-muted)',
                    borderTop: '1px solid var(--border)', paddingTop: 8,
                  }}>
                    <strong style={{ color: 'var(--navy)' }}>Suggested:</strong> {alert.suggestedAction}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
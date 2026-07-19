const RISK_COLOR = {
  LOW: '#1f8a55',
  MEDIUM: '#b8790a',
  HIGH: '#c1502e',
  CRITICAL: '#b3261e',
};

export default function HotspotsGrid({ hotspots, loading, error }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Hotspots</h2>
        <span className="count">{hotspots.length}</span>
      </div>

      {loading && <p className="empty-state">Loading hotspots…</p>}
      {error && <div className="error-state">{error}</div>}
      {!loading && !error && hotspots.length === 0 && (
        <p className="empty-state">No hotspots identified from current data.</p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
        {hotspots.map((h, i) => {
          const color = RISK_COLOR[h.riskLevel] || '#64738c';

          return (
            <div
              key={h.district ?? i}
              style={{
                background: 'var(--panel)', border: '1px solid var(--border)',
                borderLeft: `3px solid ${color}`, borderRadius: 6, padding: '14px 16px',
                boxShadow: '0 1px 2px rgba(26,41,66,0.04)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <h3 style={{ fontSize: 15, color: 'var(--navy)' }}>{h.district}</h3>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600,
                  letterSpacing: '0.04em', color, textTransform: 'uppercase',
                }}>
                  {h.riskLevel}
                </span>
              </div>

              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 24, margin: '10px 0 4px', color: 'var(--navy)' }}>
                {h.totalCrimes}
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
                incidents recorded
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
import { useEffect, useState } from 'react';
import { crimeApi } from '../api/client';
import './PredictiveRisk.css';

const RISK_COLORS = {
  LOW: '#1f8a55',
  MEDIUM: '#b8790a',
  HIGH: '#c1502e',
  CRITICAL: '#b3261e',
};

const TREND_ARROW = {
  RISING: '▲',
  FALLING: '▼',
  STABLE: '▬',
};

export default function PredictiveRisk() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    crimeApi.getPredictions()
      .then((data) => { if (!cancelled) setPredictions(data); })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load predictions'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="predictive-risk--empty">Loading predictions…</div>;
  if (error) return <div className="predictive-risk--empty">Couldn't load predictions: {error}</div>;
  if (predictions.length === 0) return <div className="predictive-risk--empty">Not enough data yet to forecast.</div>;

  return (
    <section className="panel predictive-risk">
      <div className="panel-header">
        <h2>Predicted Risk — Next 7 Days</h2>
        <span className="count">{predictions.length}</span>
      </div>

      <div className="predictive-risk__grid">
        {predictions.map((p) => {
          const color = RISK_COLORS[p.riskLevel] || '#64738c';
          const maxHistory = Math.max(...p.weeklyHistory, 1);

          return (
            <div key={p.district} className="predictive-risk__card" style={{ borderLeftColor: color }}>
              <div className="predictive-risk__card-top">
                <h3>
                  {p.district}
                  <span className="predictive-risk__info" tabIndex={0}>
                    ⓘ
                    <span className="predictive-risk__tooltip">
                      Forecast uses a 6-week severity-weighted linear trend, not just last week vs. next week —
                      a quiet single week can still sit inside a rising or flat longer-term pattern.
                    </span>
                  </span>
                </h3>
                <span className="predictive-risk__badge" style={{ background: color }}>
                  {p.riskLevel}
                </span>
              </div>

              <div className="predictive-risk__score-row">
                <div>
                  <span className="predictive-risk__score">{p.predictedNextWeekScore}</span>
                  <span className="predictive-risk__score-label">predicted score</span>
                </div>
                <div className={`predictive-risk__trend predictive-risk__trend--${p.trend.toLowerCase()}`}>
                  {TREND_ARROW[p.trend]} {p.trend}
                </div>
              </div>

              {/* mini sparkline made from plain divs — no chart library needed */}
              <div className="predictive-risk__sparkline">
                {p.weeklyHistory.map((v, i) => (
                  <div
                    key={i}
                    className="predictive-risk__bar"
                    style={{ height: `${Math.max(6, (v / maxHistory) * 36)}px`, background: color }}
                    title={`Week ${i + 1}: ${v}`}
                  />
                ))}
              </div>

              <p className="predictive-risk__explanation">{p.explanation}</p>
              <p className="predictive-risk__confidence">Confidence: {(p.confidence * 100).toFixed(0)}%</p>
            </div>

          );
        })}
      </div>
    </section>
  );
}
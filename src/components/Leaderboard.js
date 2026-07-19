import { useEffect, useState } from 'react';
import { crimeApi } from '../api/client';
import OfficerLeaderboard from './OfficerLeaderboard';
import './Leaderboard.css';

const RISK_COLORS = {
  LOW: 'var(--risk-low, #1f8a55)',
  MEDIUM: 'var(--risk-medium, #d98c2b)',
  HIGH: 'var(--risk-high, #c0392b)',
  CRITICAL: 'var(--risk-critical, #8e1f1f)',
};

function DistrictView() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    crimeApi
      .getLeaderboard()
      .then((data) => {
        if (cancelled) return;
        const sorted = [...data].sort((a, b) => b.safetyScore - a.safetyScore);
        setRows(sorted);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load leaderboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="leaderboard--empty">Loading leaderboard{'\u2026'}</div>;
  }
  if (error) {
    return <div className="leaderboard--empty">Couldn't load leaderboard: {error}</div>;
  }
  if (rows.length === 0) {
    return <div className="leaderboard--empty">No district data yet.</div>;
  }

  return (
    <div className="leaderboard__list">
      {rows.map((row, i) => {
        const rank = i + 1;
        const color = RISK_COLORS[row.riskLevel] || 'var(--text-muted)';
        return (
          <div className="leaderboard__row" key={row.district}>
            <div className={`leaderboard__rank ${rank <= 3 ? 'leaderboard__rank--top' : ''}`}>
              {rank}
            </div>

            <div className="leaderboard__main">
              <div className="leaderboard__district-line">
                <span className="leaderboard__district">{row.district}</span>
                <span className="leaderboard__badge" style={{ background: color }}>
                  {row.riskLevel}
                </span>
              </div>

              <div className="leaderboard__bar-track">
                <div
                  className="leaderboard__bar-fill"
                  style={{ width: `${row.safetyScore}%`, background: color }}
                />
              </div>
            </div>

            <div className="leaderboard__stats">
              <div className="leaderboard__stat">
                <span className="leaderboard__stat-value">{row.safetyScore}</span>
                <span className="leaderboard__stat-label">safety score</span>
              </div>
              <div className="leaderboard__stat">
                <span className="leaderboard__stat-value">{row.totalCrimes}</span>
                <span className="leaderboard__stat-label">total crimes</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Leaderboard() {
  const [mode, setMode] = useState('district'); // 'district' | 'officer'

  return (
    <div className="leaderboard">
      <div className="leaderboard__header">
        <h2>{mode === 'district' ? 'District Safety Leaderboard' : 'Officer Caseload & Closure Rate'}</h2>
        <p className="leaderboard__subtitle">
          {mode === 'district'
            ? 'Ranked by safety score \u2014 highest is safest'
            : "Ranked by closure rate \u2014 how much of each officer's caseload is SOLVED or CLOSED"}
        </p>

        <div className="leaderboard__mode-toggle">
          <button
            className={`leaderboard__mode-btn ${mode === 'district' ? 'is-active' : ''}`}
            onClick={() => setMode('district')}
          >
            By District
          </button>
          <button
            className={`leaderboard__mode-btn ${mode === 'officer' ? 'is-active' : ''}`}
            onClick={() => setMode('officer')}
          >
            By Officer
          </button>
        </div>
      </div>

      {mode === 'district' ? <DistrictView /> : <OfficerLeaderboard />}
    </div>
  );
}
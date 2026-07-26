import { useEffect, useState } from 'react';
import { crimeApi } from '../api/client';
import CaseListModal from './CaseListModal';
import './OfficerLeaderboard.css';

export default function OfficerLeaderboard() {
  const [officers, setOfficers] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedOfficer, setSelectedOfficer] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    crimeApi
      .getOfficerLeaderboard()
      .then((data) => {
        if (!cancelled) setOfficers(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load officer leaderboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="officer-leaderboard officer-leaderboard--empty">Loading officer stats{'\u2026'}</div>;
  }
  if (error) {
    return <div className="officer-leaderboard officer-leaderboard--empty">Couldn't load officer stats: {error}</div>;
  }
  if (!officers || officers.length === 0) {
    return (
      <div className="officer-leaderboard officer-leaderboard--empty">
        No officer assignments yet. Assign officers to cases to populate this view.
      </div>
    );
  }

  return (
    <div className="officer-leaderboard">
      <ul className="officer-leaderboard__list">
        {officers.map((o, i) => (
          <li key={o.officerName} className="officer-leaderboard__row">
            <span className={`officer-leaderboard__rank ${i === 0 ? 'is-top' : ''}`}>{i + 1}</span>

            <div className="officer-leaderboard__main">
              <div className="officer-leaderboard__name-row">
                <span className="officer-leaderboard__name">{o.officerName}</span>
                <span className="officer-leaderboard__rate">{o.closureRate}%</span>
              </div>
              <div className="officer-leaderboard__bar-track">
                <div
                  className="officer-leaderboard__bar-fill"
                  style={{ width: `${Math.min(100, o.closureRate)}%` }}
                />
              </div>
              <div className="officer-leaderboard__meta">
                <span>{o.casesAssigned} assigned</span>
                <span>{o.casesClosed} closed</span>
                <span>{o.casesOpen} open</span>
                <span className="officer-leaderboard__top-category">most common: {o.topCategory}</span>
                <span
                  className="officer-leaderboard__view-cases"
                  onClick={() => setSelectedOfficer({ id: o.officerId, name: o.officerName })}
                >
                  View Cases →
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {selectedOfficer && (
        <CaseListModal
          officerId={selectedOfficer.id}
          officerName={selectedOfficer.name}
          onClose={() => setSelectedOfficer(null)}
        />
      )}
    </div>
  );
}
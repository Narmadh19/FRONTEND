import { useEffect, useState } from 'react';
import { crimeApi } from '../api/client';
import './CaseModals.css';

export default function CaseDetailModal({ caseId, onClose }) {
  const [linkedCases, setLinkedCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    crimeApi.getLinkedCases(caseId)
      .then((data) => { if (!cancelled) setLinkedCases(data); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [caseId]);

  return (
    <div className="case-modal__overlay case-modal__overlay--nested" onClick={onClose}>
      <div className="case-modal case-modal--detail" onClick={(e) => e.stopPropagation()}>
        <div className="case-modal__header">
          <h2>CASE-{String(caseId).padStart(4, '0')} — Linked Cases</h2>
          <button className="case-modal__close" onClick={onClose}>×</button>
        </div>

        {loading && <p className="case-modal__empty">Looking for related cases…</p>}
        {error && <p className="case-modal__empty">Couldn't load linked cases: {error}</p>}
        {!loading && !error && linkedCases.length === 0 && (
          <p className="case-modal__empty">No cases strongly match this one yet.</p>
        )}

        <div className="case-modal__linked-list">
          {linkedCases.map((lc) => (
            <div key={lc.id} className="linked-case-card">
              <div className="linked-case-card__top">
                <span className="linked-case-card__ref">{lc.caseReference}</span>
                <span className="linked-case-card__score">{lc.matchScore}% match</span>
              </div>

              {lc.fullAccess ? (
                <p className="linked-case-card__title">{lc.title}</p>
              ) : (
                <p className="linked-case-card__restricted">
                  🔒 Details restricted — not assigned to you. Request access from the case owner or a supervisor.
                </p>
              )}

              <p className="linked-case-card__meta">
                {lc.category} · {lc.district} · {lc.occurredOn}
              </p>

              <ul className="linked-case-card__reasons">
                {lc.matchReasons.map((reason, i) => (
                  <li key={i}>{reason}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
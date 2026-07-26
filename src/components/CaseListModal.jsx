import { useEffect, useState } from 'react';
import { crimeApi } from '../api/client';
import CaseDetailModal from './CaseDetailModal';
import './CaseModals.css';

export default function CaseListModal({ officerId, officerName, onClose }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCaseId, setSelectedCaseId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    crimeApi.getOfficerCases(officerId)
      .then((data) => { if (!cancelled) setCases(data); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [officerId]);

  return (
    <div className="case-modal__overlay" onClick={onClose}>
      <div className="case-modal" onClick={(e) => e.stopPropagation()}>
        <div className="case-modal__header">
          <h2>Cases — {officerName}</h2>
          <button className="case-modal__close" onClick={onClose}>×</button>
        </div>

        {loading && <p className="case-modal__empty">Loading cases…</p>}
        {error && <p className="case-modal__empty">Couldn't load cases: {error}</p>}
        {!loading && !error && cases.length === 0 && (
          <p className="case-modal__empty">No cases assigned to this officer.</p>
        )}

        <div className="case-modal__list">
          {cases.map((c) => (
            <button
              key={c.id}
              className="case-modal__row"
              onClick={() => setSelectedCaseId(c.id)}
            >
              <span className="case-modal__row-title">{c.title}</span>
              <span className="case-modal__row-meta">
                {c.category} · {c.district} · {c.status}
              </span>
            </button>
          ))}
        </div>
      </div>

      {selectedCaseId && (
        <CaseDetailModal caseId={selectedCaseId} onClose={() => setSelectedCaseId(null)} />
      )}
    </div>
  );
}
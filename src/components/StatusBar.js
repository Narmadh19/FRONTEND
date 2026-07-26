import { useEffect, useState } from 'react';

export default function StatusBar({ lastUpdated, onRefresh, view, onViewChange }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 24px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--panel)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: 'var(--risk-low)',
            boxShadow: '0 0 0 4px rgba(31, 138, 85, 0.15)',
          }}
        />
        <h1 style={{ fontSize: 18, letterSpacing: '0.02em', color: 'var(--navy)' }}>
          CrimeVision OS
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          className={`tab-btn ${view === 'overview' ? 'active' : ''}`}
          onClick={() => onViewChange('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${view === 'map' ? 'active' : ''}`}
          onClick={() => onViewChange('map')}
        >
          Map
        </button>
        <button
          className={`tab-btn ${view === 'network' ? 'active' : ''}`}
          onClick={() => onViewChange('network')}
        >
          Network
        </button>
        <button
          className={`tab-btn ${view === 'leaderboard' ? 'active' : ''}`}
          onClick={() => onViewChange('leaderboard')}
        >
          Leaderboard
        </button>
        <button
  className={`tab-btn ${view === 'predictions' ? 'active' : ''}`}
  onClick={() => onViewChange('predictions')}
>
  Predictions
</button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
          {time.toLocaleTimeString()}
        </span>
        {lastUpdated && (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
            synced {lastUpdated.toLocaleTimeString()}
          </span>
        )}
        <button
          onClick={onRefresh}
          style={{
            background: 'var(--navy)',
            border: '1px solid var(--navy)',
            color: '#fff',
            padding: '6px 14px',
            borderRadius: 4,
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Refresh
        </button>
        
      </div>
    </header>
  );
}
import { useCallback, useEffect, useState } from 'react';
import StatusBar from './components/StatusBar';
import AlertsFeed from './components/AlertsFeed';
import HotspotsGrid from './components/HotspotsGrid';
import CrimeMap from './components/CrimeMap';
import { crimeApi } from './api/client';
import OffenderNetwork from './components/OffenderNetwork';
import Leaderboard from './components/Leaderboard';
import PredictiveRisk from './components/PredictiveRisk';

export default function App() {
  const [view, setView] = useState('overview');

  const [hotspots, setHotspots] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [crimes, setCrimes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [hotspotData, alertData, crimeData] = await Promise.all([
        crimeApi.getHotspots(),
        crimeApi.getAlerts(),
        crimeApi.getAll(),
      ]);
      setHotspots(hotspotData);
      setAlerts(alertData);
      setCrimes(crimeData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div className="app-shell">
      <StatusBar lastUpdated={lastUpdated} onRefresh={fetchData} view={view} onViewChange={setView} />
      <main className={`app-main ${view !== 'overview' ? 'map-view' : ''}`}>
        {view === 'overview' && (
          <>
            <AlertsFeed alerts={alerts} loading={loading} error={error} />
            <HotspotsGrid hotspots={hotspots} loading={loading} error={error} />
          </>
        )}
        {view === 'map' && (
          <CrimeMap crimes={crimes} loading={loading} error={error} />
        )}
        {view === 'network' && (
          <OffenderNetwork />
        )}
        {view === 'leaderboard' && (
          <Leaderboard />
        )}
        {view === 'predictions' && <PredictiveRisk />}
      </main>
    </div>
  );
}
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const SEVERITY_COLOR = {
  LOW: '#1f8a55',
  MEDIUM: '#b8790a',
  HIGH: '#c1502e',
  CRITICAL: '#b3261e',
};

// Dindigul, TN default center
const DEFAULT_CENTER = [10.3624, 77.9695];

export default function CrimeMap({ crimes, loading, error }) {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const markersRef = useRef([]);

  // init map once
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    mapRef.current = L.map(containerRef.current).setView(DEFAULT_CENTER, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // plot markers whenever crimes change
  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    crimes.forEach((c) => {
      if (c.latitude == null || c.longitude == null) return;
      const color = SEVERITY_COLOR[c.severity] || '#2456a6';

      const marker = L.circleMarker([c.latitude, c.longitude], {
        radius: 7,
        color,
        fillColor: color,
        fillOpacity: 0.75,
        weight: 1.5,
      }).addTo(mapRef.current);

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; font-size: 13px; color: #1a2942;">
          <strong>${c.title || c.category}</strong><br/>
          ${c.category} · ${c.district || ''}<br/>
          <span style="color:#64738c;">${c.occurredAt ? new Date(c.occurredAt).toLocaleString() : ''}</span>
        </div>
      `);

      markersRef.current.push(marker);
    });
  }, [crimes]);

  return (
    <section className="panel" style={{ padding: 0, position: 'relative' }}>
      {loading && (
        <div className="empty-state" style={{ position: 'absolute', top: 16, left: 16, zIndex: 1000, background: 'var(--panel)', padding: '6px 12px', borderRadius: 4, border: '1px solid var(--border)' }}>
          Loading crime data…
        </div>
      )}
      {error && (
        <div className="error-state" style={{ position: 'absolute', top: 16, left: 16, zIndex: 1000 }}>
          {error}
        </div>
      )}
      <div ref={containerRef} style={{ width: '100%', height: 'calc(100vh - 65px)' }} />
    </section>
  );
}
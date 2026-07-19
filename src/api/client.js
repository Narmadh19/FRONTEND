const BASE_URL = '/api/crimes';

async function request(path) {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}

export const crimeApi = {
  getAll: () => request(''),
  getHotspots: () => request('/hotspots'),
  getAlerts: () => request('/alerts'),
  getLeaderboard: () => request('/leaderboard'),
  getOfficerLeaderboard: () => request('/officers/leaderboard'),
};

// Kept as a standalone export too — OffenderNetwork.js imports this
// directly (`import { getNetwork } from "../api/client"`), not via
// crimeApi, so removing it would break the Network tab.
export const getNetwork = () => request('/network');
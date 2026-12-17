// FastAPI integration client. Demo mode works without a running backend.
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

async function call(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) throw new Error(await response.text() || `API error ${response.status}`);
  return response.status === 204 ? null : response.json();
}

export const api = {
  health: () => call('/health'),
  players: () => call('/players'),
  player: (id) => call(`/players/${id}`),
  assessments: () => call('/assessments'),
  saveAssessment: (payload) => call('/assessments', { method: 'POST', body: JSON.stringify(payload) }),
  analytics: (id) => call(`/analytics/players/${id}`),
  uploadVideo: (file) => {
    const body = new FormData();
    body.append('file', file);
    return fetch(`${API_BASE}/videos`, { method: 'POST', body }).then(async response => {
      if (!response.ok) throw new Error(await response.text() || 'Upload failed');
      return response.json();
    });
  },
};

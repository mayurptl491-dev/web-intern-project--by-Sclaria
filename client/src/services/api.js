const BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/+$/, '');

export const assetUrl = (path) => `${BASE}${path}`;

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, options);
  } catch {
    throw new Error('Network error. Check your connection and that the server is running.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new Error(data?.error?.message || `Server error (${res.status}). Please try again.`);
  }
  return data;
}

export const getHealth = () => request('/api/health');
export const getVoices = () => request('/api/voices');
export const createSpeech = (body) =>
  request('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

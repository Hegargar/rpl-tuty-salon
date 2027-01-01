export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const ASSET_BASE = import.meta.env.VITE_ASSET_URL || 'http://localhost:5000';

export function getToken() {
  return localStorage.getItem('tuty_cms_token');
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Permintaan gagal diproses.');
  }
  return data;
}

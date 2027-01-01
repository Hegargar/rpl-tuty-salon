export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const ASSET_BASE = import.meta.env.VITE_ASSET_URL || 'http://localhost:5000';

export async function fetchPublicData() {
  const res = await fetch(`${API_BASE}/public`);
  if (!res.ok) throw new Error('Gagal memuat data dari server.');
  return res.json();
}

export async function sendChatbotQuestion(question) {
  const res = await fetch(`${API_BASE}/chatbot/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error('Gagal menghubungi Chatbot.');
  return res.json();
}

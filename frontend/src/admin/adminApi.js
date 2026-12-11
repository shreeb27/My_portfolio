import { API } from '../lib/api.js';

const KEY = 'admin_token';
export const getToken = () => sessionStorage.getItem(KEY) || '';
export const setToken = (t) => (t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY));

export async function login(password) {
  const res = await fetch(`${API}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Login failed.');
  setToken(data.token);
}

// Authenticated request helper. Pass `body` for JSON or `form` for FormData.
export async function request(path, { method = 'GET', body, form } = {}) {
  const headers = { Authorization: `Bearer ${getToken()}` };
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  let res;
  try {
    res = await fetch(`${API}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the server. Is the Flask backend running?');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { setToken(''); window.dispatchEvent(new Event('admin-logout')); }
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

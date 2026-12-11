// Base URL of the Flask API ('' in development because Vite proxies /api and /uploads).
export const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Files uploaded through the admin panel are served by Flask at /uploads/...
export const withApi = (url) => (typeof url === 'string' && url.startsWith('/uploads/') ? `${API}${url}` : url);

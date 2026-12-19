import axios from 'axios';

const TOKEN_KEY = 'dabneuli_token';
export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: t => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* private mode */ } },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* private mode */ } },
};

// One axios instance for the whole app. The back-end address comes from .env (VITE_API_URL).
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`,
  timeout: 25000,
});

// Adds the saved JWT to every request, so protected routes know who is asking.
api.interceptors.request.use(config => {
  const t = tokenStore.get();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

// If the server says the token is no longer valid, tell the app to log out.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = fn => { onUnauthorized = fn; };
api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401 && tokenStore.get()) onUnauthorized();
    return Promise.reject(err);
  },
);

// A message that can be shown to the user, plus per-field problems for forms.
export function errorInfo(err) {
  if (err?.response) {
    return {
      message: err.response.data?.error || 'რაღაც შეცდომა მოხდა.',
      fields: err.response.data?.details || {},
      status: err.response.status,
    };
  }
  if (err?.code === 'ECONNABORTED') return { message: 'სერვერი დიდხანს არ პასუხობს. სცადე თავიდან.', fields: {} };
  return { message: 'სერვერთან კავშირი ვერ დამყარდა. შეამოწმე ინტერნეტი.', fields: {} };
}

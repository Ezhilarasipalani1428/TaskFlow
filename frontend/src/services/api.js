import axios from 'axios';
import { clearToken, getToken } from '../utils/token';

export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') || '';

const api = axios.create({
  baseURL: API_BASE ? `${API_BASE}/api` : '/api',
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const SESSION_EXPIRED_EVENT = 'taskflow:session-expired';

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the server. Check that the API is running.'
        : 'Something went wrong. Please try again.');

    if (status === 401 && getToken()) {
      clearToken();
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }

    return Promise.reject({
      status,
      message,
      errors: error.response?.data?.errors ?? {},
      original: error,
    });
  }
);

export default api;

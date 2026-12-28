import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL;
const API_BASE_URL = (
  rawApiUrl && rawApiUrl.trim()
    ? rawApiUrl.trim()
    : import.meta.env.DEV
      ? 'http://localhost:5000/api'
      : '/api'
).replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

export const getStoredToken = () => {
  return localStorage.getItem('krikbuzz_token') || sessionStorage.getItem('krikbuzz_token');
};

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthAttempt =
      url.includes('/auth/login') || url.includes('/auth/signup') || url.includes('/auth/google');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem('krikbuzz_token');
      localStorage.removeItem('krikbuzz_user');
      sessionStorage.removeItem('krikbuzz_token');
      sessionStorage.removeItem('krikbuzz_user');
    }
    return Promise.reject(error);
  }
);

export default api;

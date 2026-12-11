import axios from 'axios';

export const TOKEN_KEY = 'whosabi_token';
export const USER_KEY = 'whosabi_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('whosabi:logout'));
    }
    return Promise.reject(err);
  }
);

/** Unwraps the backend's { success, message, data } envelope. */
export const unwrap = (res) => res.data?.data;

/** Turns any failure into a readable message. */
export const errorMessage = (err) =>
  err.response?.data?.message ||
  (err.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check that the backend is running.' : err.message) ||
  'Something went wrong.';

export default api;

import axios from 'axios';

let inMemoryToken = null;
let unauthorizedHandler = null;
let forbiddenHandler = null;

export function setAuthTokenMemory(token) {
  inMemoryToken = token;
}

export function getAuthTokenMemory() {
  return inMemoryToken;
}

export function registerAuthErrorHandlers(handlers) {
  unauthorizedHandler = handlers.onUnauthorized || null;
  forbiddenHandler = handlers.onForbidden || null;
}

const apiOrigin = import.meta.env.VITE_API_URL
  ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '')
  : '';

const baseURL = apiOrigin ? `${apiOrigin}/api` : '/api';

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^(https?:\/\/|blob:|data:)/i.test(url)) return url;
  if (url.startsWith('/api') && apiOrigin) return `${apiOrigin}${url}`;
  return url;
}

export const axiosClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30000,
});

axiosClient.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const isGet = String(config?.method || '').toLowerCase() === 'get';
    const isTransient = !error.response || error.code === 'ECONNABORTED';

    if (config && isGet && isTransient) {
      const retryCount = config.__retryCount || 0;
      if (retryCount < 2) {
        config.__retryCount = retryCount + 1;
        await new Promise((resolve) => setTimeout(resolve, 600 * config.__retryCount));
        return axiosClient(config);
      }
    }

    const status = error.response?.status;
    const url = config?.url || '';
    const message = error.response?.data?.message || error.message || 'Request failed.';

    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      inMemoryToken = null;
      unauthorizedHandler?.(message || 'Your session has expired. Please sign in again.');
    } else if (status === 403 && !isAuthAttempt) {
      forbiddenHandler?.(message || 'You do not have permission to perform this action.');
    }

    return Promise.reject(error);
  },
);

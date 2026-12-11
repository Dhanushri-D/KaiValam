import axios from 'axios';

const DEFAULT_API_BASE_URL = 'https://kaivalam.onrender.com/api/v1';
const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL)
  .trim()
  .replace(/\/+$/, '');

export const API_BASE_URL = RAW_API_BASE_URL.endsWith('/api/v1')
  ? RAW_API_BASE_URL
  : `${RAW_API_BASE_URL}/api/v1`;

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, '');

export function resolveBackendAssetUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('/api/')) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

let inMemoryAccessToken = null;
let onSessionExpiredCallback = null;
let csrfToken = null;

export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function registerSessionExpiredHandler(cb) {
  onSessionExpiredCallback = cb;
}

function getCookie(name) {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function ensureCsrfCookie() {
  if (!csrfToken && !getCookie('XSRF-TOKEN')) {
    try {
      const response = await apiClient.get('/auth/csrf');
      csrfToken = response.data?.data?.token || null;
    } catch {
      // Ignore if backend is temporarily unreachable
    }
  }
}

apiClient.interceptors.request.use((config) => {
  if (inMemoryAccessToken) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  const url = config.url || '';
  if (url.includes('/auth/refresh') || url.includes('/auth/logout')) {
    const xsrf = csrfToken || getCookie('XSRF-TOKEN');
    if (xsrf) {
      config.headers['X-XSRF-TOKEN'] = xsrf;
    }
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/forgot-password') ||
      url.includes('/auth/reset-password');

    if (status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = (async () => {
            await ensureCsrfCookie();
            const res = await apiClient.post('/auth/refresh');
            const newToken = res.data?.data?.accessToken || null;
            setAccessToken(newToken);
            return newToken;
          })().finally(() => {
            refreshPromise = null;
          });
        }
        const token = await refreshPromise;
        if (token) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }
      } catch {
        setAccessToken(null);
        onSessionExpiredCallback?.();
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiError(error) {
  if (!error) {
    return { message: 'An unexpected error occurred.', fieldErrors: {} };
  }
  if (!error.response) {
    return {
      message: 'Unable to reach the KaiValam server. Please ensure the backend is running.',
      fieldErrors: {},
    };
  }
  const payload = error.response.data;
  return {
    message: payload?.message || `Request failed (${error.response.status})`,
    fieldErrors: payload?.fieldErrors || {},
    status: error.response.status,
  };
}


import axios from 'axios';

const ACCESS_TOKEN_KEY = 'sanedu_access_token';

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  try {
    return (
      window.localStorage.getItem(ACCESS_TOKEN_KEY) ||
      window.sessionStorage.getItem(ACCESS_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function clearAuthToken() {
  if (typeof window === 'undefined') return;
  for (const storage of ['localStorage', 'sessionStorage']) {
    try {
      window[storage].removeItem(ACCESS_TOKEN_KEY);
    } catch {
      // Storage may be unavailable in some browser configurations.
    }
  }
}

export function storeAuthToken(token, rememberMe = false) {
  clearAuthToken();
  const storage = rememberMe ? window.localStorage : window.sessionStorage;
  storage.setItem(ACCESS_TOKEN_KEY, token);
}

const DEFAULT_API_ORIGIN = 'https://sanedu-backend-production.up.railway.app';
const API_PREFIX = '/api/v1';

export function normalizeApiBaseUrl(rawUrl) {
  const cleaned = (rawUrl || DEFAULT_API_ORIGIN).trim().replace(/\/+$/, '');
  if (!cleaned) return `${DEFAULT_API_ORIGIN}${API_PREFIX}`;
  const withoutDuplicatePrefix = cleaned.replace(/(?:\/api\/v1)+$/, '');
  return `${withoutDuplicatePrefix}${API_PREFIX}`;
}

export const API_BASE_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL
);

export const studentHttp = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

studentHttp.interceptors.request.use((config) => {
  if (typeof config.url === 'string') {
    if (config.url === API_PREFIX) {
      config.url = '/';
    } else if (config.url.startsWith(`${API_PREFIX}/`)) {
      config.url = config.url.replace(/^(?:\/api\/v1)+(?=\/|$)/, '') || '/';
    }
  }

  if (config.headers) {
    const isFormData =
      typeof FormData !== 'undefined' && config.data instanceof FormData;

    if (isFormData) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
      } else {
        delete config.headers['Content-Type'];
      }
    } else {
      const hasContentType =
        typeof config.headers.get === 'function'
          ? Boolean(config.headers.get('Content-Type'))
          : Boolean(config.headers['Content-Type']);

      if (!hasContentType) {
        if (typeof config.headers.set === 'function') {
          config.headers.set('Content-Type', 'application/json');
        } else {
          config.headers['Content-Type'] = 'application/json';
        }
      }
    }

    if (config.authenticated) {
      const token = getAuthToken();
      if (token) {
        if (typeof config.headers.set === 'function') {
          config.headers.set('Authorization', `Bearer ${token}`);
        } else {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    }
  }

  return config;
});

function extractServerErrorMessage(data) {
  if (!data || typeof data !== 'object') return null;
  if (typeof data.error?.message === 'string' && data.error.message.trim()) {
    return data.error.message.trim();
  }
  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof data.error === 'string' && data.error.trim()) {
    return data.error.trim();
  }
  return null;
}

export function apiErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!error) return fallback;

  // 1. Timeout error (server lambat merespons / cold start)
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return 'Permintaan ke layanan Sanedu melebihi batas waktu. Coba lagi beberapa saat.';
  }

  // 2. Network / CORS error (tidak ada response dari server)
  if (error.code === 'ERR_NETWORK' || (error.isAxiosError && !error.response)) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.';
    }
    return 'Tidak dapat terhubung ke layanan Sanedu (gangguan jaringan atau CORS). Coba lagi.';
  }

  // 3. HTTP error response dari backend (validasi / auth / not found / server error)
  const status = error.response?.status;
  const serverMessage = extractServerErrorMessage(error.response?.data);

  if (status === 429) {
    return serverMessage || 'Terlalu banyak percobaan. Coba lagi sebentar.';
  }

  if (serverMessage) {
    return serverMessage;
  }

  if (status === 400 || status === 422) {
    return 'Data yang dikirim tidak valid. Periksa kembali isian Anda.';
  }
  if (status === 401) {
    return 'Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.';
  }
  if (status === 403) {
    return 'Anda tidak memiliki akses untuk tindakan ini.';
  }
  if (status === 404) {
    return 'Layanan atau data yang diminta tidak ditemukan.';
  }
  if (status === 409) {
    return 'Terjadi konflik data. Periksa kembali data yang dikirim.';
  }
  if (typeof status === 'number' && status >= 500) {
    return 'Layanan Sanedu sedang mengalami gangguan server. Coba lagi beberapa saat.';
  }

  // 4. Non-Axios runtime error atau fallback
  if (!error.isAxiosError && typeof error.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }

  return fallback;
}

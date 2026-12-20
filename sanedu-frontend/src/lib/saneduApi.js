import { toast } from 'sonner';
import { API_BASE_URL, clearAuthToken, getAuthToken } from './axios';
import {
  normalizeSessionDetail,
  normalizeSessionListItem,
  normalizeUserRecord,
} from './consultantFormatters';

export { clearAuthToken, getAuthToken };

export const DEFAULT_REQUEST_TIMEOUT_MS = 30000;

/**
 * Pemetaan kode error standar Kontrak API Sanedu (/api/v1) ke pesan user-friendly.
 */
export const SANEDU_ERROR_MESSAGES = {
  UNAUTHORIZED: 'Sesi login telah berakhir. Mengarahkan ke halaman masuk...',
  INVALID_CREDENTIALS: 'Email atau kata sandi salah.',
  FORBIDDEN: 'Akun Anda tidak memiliki akses untuk tindakan ini.',
  NOT_FOUND: 'Data yang diminta tidak ditemukan.',
  USER_NOT_FOUND: 'Pengguna tidak ditemukan.',
  QUESTION_NOT_FOUND: 'Soal tidak ditemukan.',
  CONFLICT: 'Terjadi konflik data. Periksa kembali data yang dikirim.',
  EMAIL_ALREADY_REGISTERED: 'Email tersebut sudah terdaftar pada akun lain.',
  RESULT_ALREADY_RELEASED:
    'Hasil sesi sudah dirilis ke siswa sehingga tidak dapat diubah lagi.',
  AI_ALREADY_PENDING:
    'Proses generate AI untuk sesi ini masih berlangsung. Mohon tunggu sebentar.',
  SESSION_NOT_SCORED:
    'Sesi belum selesai dinilai sehingga belum dapat diproses.',
  RECOMMENDATION_NOT_READY:
    'Draf rekomendasi AI belum siap untuk ditinjau.',
  SESSION_LOCKED: 'Sesi sudah dikunci dan tidak dapat diubah lagi.',
  ALREADY_SUBMITTED: 'Sesi asesmen sudah dikirim sebelumnya.',
  QUESTION_NUMBER_EXISTS: 'Nomor soal sudah digunakan.',
  QUESTION_IN_USE: 'Soal sudah memiliki jawaban dan tidak dapat dihapus.',
  INVALID_INPUT: 'Periksa kembali data yang dimasukkan agar sesuai ketentuan.',
  INCOMPLETE_ANSWERS: 'Masih terdapat pertanyaan yang belum dijawab.',
  RATE_LIMITED:
    'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.',
  AI_PROVIDER_TIMEOUT:
    'Layanan AI mengalami batas waktu. Silakan coba generate ulang.',
  LLM_TIMEOUT:
    'Layanan AI mengalami batas waktu. Silakan coba generate ulang.',
  LLM_UPSTREAM_ERROR:
    'Penyedia layanan AI mengalami gangguan sementara. Silakan coba generate ulang.',
  LLM_OUTPUT_INVALID:
    'Keluaran layanan AI tidak sesuai format. Silakan coba generate ulang.',
  LLM_QUOTA_EXCEEDED:
    'Kuota layanan AI telah habis. Skor asesmen tetap dapat ditinjau secara manual.',
  LLM_NOT_CONFIGURED:
    'Layanan AI belum dikonfigurasi di server. Skor asesmen tetap dapat ditinjau secara manual.',
  INTERRUPTED:
    'Proses pembuatan draf AI terhenti sebelum selesai. Silakan coba generate ulang.',
  AI_UNREACHABLE:
    'Layanan AI sedang tidak dapat dijangkau. Silakan coba beberapa saat lagi.',
  INTERNAL_ERROR:
    'Layanan Sanedu sedang mengalami gangguan internal. Coba lagi beberapa saat.',
  SERVICE_UNAVAILABLE:
    'Layanan Sanedu sedang tidak tersedia. Coba lagi beberapa saat.',
  REQUEST_TIMEOUT:
    'Permintaan ke server Sanedu melebihi batas waktu. Silakan coba lagi.',
  NETWORK_ERROR: 'Tidak dapat terhubung ke server Sanedu. Periksa koneksi Anda.',
};

function resolveDefaultErrorCode(status) {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 400 || status === 422) return 'INVALID_INPUT';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 503) return 'SERVICE_UNAVAILABLE';
  if (typeof status === 'number' && status >= 500) return 'INTERNAL_ERROR';
  return 'UNKNOWN_ERROR';
}

export class SaneduApiError extends Error {
  constructor({
    status = 500,
    code = 'UNKNOWN_ERROR',
    message = '',
    details = null,
    requestId = null,
  } = {}) {
    super(message || SANEDU_ERROR_MESSAGES[code] || 'Terjadi kesalahan sistem.');
    this.name = 'SaneduApiError';
    this.status = status;
    this.code = code;
    this.details = details ?? null;
    this.request_id = requestId ?? null;
    this.requestId = requestId ?? null;
  }
}

export const SANEDU_UNAUTHORIZED_EVENT = 'sanedu:unauthorized';

let unauthorizedHandler = null;
let unauthorizedRedirectInFlight = false;
let unauthorizedResetTimer = null;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

export function resetUnauthorizedRedirectState() {
  unauthorizedRedirectInFlight = false;
  if (unauthorizedResetTimer) {
    clearTimeout(unauthorizedResetTimer);
    unauthorizedResetTimer = null;
  }
}

export function handleUnauthorizedRedirect() {
  clearAuthToken();

  if (
    typeof window !== 'undefined' &&
    window.location?.pathname?.startsWith('/login')
  ) {
    return;
  }

  if (unauthorizedRedirectInFlight) {
    return;
  }

  unauthorizedRedirectInFlight = true;
  if (unauthorizedResetTimer) {
    clearTimeout(unauthorizedResetTimer);
  }
  unauthorizedResetTimer = setTimeout(() => {
    unauthorizedRedirectInFlight = false;
    unauthorizedResetTimer = null;
  }, 1500);

  toast.error(SANEDU_ERROR_MESSAGES.UNAUTHORIZED, { id: 'sanedu-auth-401' });

  if (typeof unauthorizedHandler === 'function') {
    unauthorizedHandler('/login');
    return;
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SANEDU_UNAUTHORIZED_EVENT));
  }
}

export function formatApiErrorDetails(details) {
  if (!details) return '';
  if (typeof details === 'string') return details.trim();
  if (Array.isArray(details) && details.length > 0) {
    const first = details[0];
    if (first && typeof first === 'object' && first.message) {
      return first.field ? `${first.field}: ${first.message}` : String(first.message);
    }
  }
  return '';
}

export function notifyApiError(error, fallbackMessage = 'Permintaan gagal diproses.') {
  if (!error || error?.name === 'AbortError') return;

  if (error instanceof SaneduApiError) {
    if (error.status === 401 && error.code === 'UNAUTHORIZED') {
      return;
    }

    const friendlyMessage =
      error.message || SANEDU_ERROR_MESSAGES[error.code] || fallbackMessage;
    const detailSummary = formatApiErrorDetails(error.details);
    const metaParts = [];
    if (detailSummary) {
      metaParts.push(detailSummary);
    }
    if (error.code && error.code !== 'UNKNOWN_ERROR') {
      metaParts.push(`Kode: ${error.code}`);
    }
    if (error.request_id) {
      metaParts.push(`ID: ${error.request_id}`);
    }

    toast.error(friendlyMessage, {
      description: metaParts.length > 0 ? metaParts.join(' • ') : undefined,
    });
    return;
  }

  toast.error(error?.message || fallbackMessage);
}

export function normalizeApiPath(path = '') {
  const trimmed = String(path || '').trim();
  if (!trimmed) return '';
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/^(?:\/api\/v1)+(?=\/|$)/, '') || '/';
}

/**
 * Wrapper fetch terpusat untuk Kontrak API Sanedu (/api/v1).
 * Otomatis menyertakan Authorization: Bearer <token>, timeout 30 detik,
 * membaca error.{code, message, details, request_id},
 * dan mengarahkan ke /login saat HTTP 401 UNAUTHORIZED tanpa redirect loop.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    params,
    body,
    auth = true,
    signal,
    timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
    skipUnauthorizedRedirect = false,
  } = options;

  const normalizedPath = normalizeApiPath(path);
  const url = new URL(`${API_BASE_URL}${normalizedPath}`, 'http://placeholder.local');
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const requestUrl = API_BASE_URL.startsWith('http')
    ? url.toString()
    : `${url.pathname}${url.search}`;

  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  let timedOut = false;
  let timeoutId = null;

  const handleExternalAbort = () => {
    controller.abort(signal?.reason);
  };

  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener('abort', handleExternalAbort, { once: true });
    }
  }

  if (typeof timeoutMs === 'number' && timeoutMs > 0) {
    timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
  }

  let response;
  try {
    response = await fetch(requestUrl, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (fetchError) {
    if (timedOut) {
      throw new SaneduApiError({
        status: 408,
        code: 'REQUEST_TIMEOUT',
        message: SANEDU_ERROR_MESSAGES.REQUEST_TIMEOUT,
      });
    }

    if (signal?.aborted || fetchError?.name === 'AbortError') {
      const abortError = new Error('Permintaan dibatalkan.');
      abortError.name = 'AbortError';
      throw abortError;
    }

    const offline =
      typeof navigator !== 'undefined' && navigator.onLine === false;
    throw new SaneduApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: offline
        ? 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.'
        : SANEDU_ERROR_MESSAGES.NETWORK_ERROR,
    });
  } finally {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    if (signal) {
      signal.removeEventListener('abort', handleExternalAbort);
    }
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorObj =
      payload?.error && typeof payload.error === 'object'
        ? payload.error
        : null;
    const errorCode =
      (typeof errorObj?.code === 'string' && errorObj.code.trim()) ||
      resolveDefaultErrorCode(response.status);
    const serverMessage =
      (typeof errorObj?.message === 'string' && errorObj.message.trim()) ||
      (typeof payload?.message === 'string' && payload.message.trim()) ||
      '';
    const errorMessage =
      serverMessage ||
      SANEDU_ERROR_MESSAGES[errorCode] ||
      `Permintaan gagal (${response.status}).`;
    const errorDetails = errorObj?.details ?? null;
    const requestId =
      (typeof errorObj?.request_id === 'string' && errorObj.request_id.trim()) ||
      response.headers?.get?.('x-request-id') ||
      null;

    if (
      auth &&
      !skipUnauthorizedRedirect &&
      (response.status === 401 || errorCode === 'UNAUTHORIZED') &&
      errorCode !== 'INVALID_CREDENTIALS'
    ) {
      handleUnauthorizedRedirect();
    }

    throw new SaneduApiError({
      status: response.status,
      code: errorCode,
      message: errorMessage,
      details: errorDetails,
      requestId,
    });
  }

  return payload;
}

/* ============================================================================
 * Service Methods (Kontrak API Sanedu v0.2)
 * ========================================================================== */

export async function getHealth(options = {}) {
  return apiRequest('/health', { auth: false, signal: options.signal });
}

export async function getAuthMe(options = {}) {
  return apiRequest('/auth/me', { signal: options.signal });
}

export async function getAdminSessions(
  {
    q = '',
    status = 'all',
    released = 'all',
    review_status = 'all',
    top_category = 'all',
    major = '',
    page = 1,
    page_size = 20,
  } = {},
  options = {}
) {
  const trimmedQ = typeof q === 'string' ? q.trim() : '';
  const trimmedTopCategory =
    typeof top_category === 'string' ? top_category.trim() : '';
  const trimmedMajor = typeof major === 'string' ? major.trim() : '';

  const raw = await apiRequest('/admin/sessions', {
    params: {
      q: trimmedQ || undefined,
      status: status && status !== 'all' ? status : undefined,
      released: released && released !== 'all' ? released : undefined,
      review_status:
        review_status && review_status !== 'all' ? review_status : undefined,
      top_category:
        trimmedTopCategory && trimmedTopCategory !== 'all'
          ? trimmedTopCategory
          : undefined,
      major: trimmedMajor || undefined,
      page,
      page_size,
    },
    signal: options.signal,
  });

  const rawItems = Array.isArray(raw?.items) ? raw.items : [];
  const items = rawItems.map(normalizeSessionListItem).filter(Boolean);
  const resolvedPageSize =
    typeof raw?.page_size === 'number' && raw.page_size > 0
      ? raw.page_size
      : page_size;
  const total =
    typeof raw?.total === 'number' && Number.isFinite(raw.total)
      ? raw.total
      : items.length;
  const totalPages = Math.max(1, Math.ceil(total / resolvedPageSize));
  const resolvedPage =
    typeof raw?.page === 'number' && raw.page > 0 ? raw.page : page;

  return {
    items,
    total,
    page: resolvedPage,
    page_size: resolvedPageSize,
    total_pages: totalPages,
  };
}

/**
 * Mengambil agregasi 4 kartu KPI menggunakan endpoint GET /api/v1/admin/sessions (page_size=1)
 * sesuai kontrak backend aktual yang tidak mengembalikan objek summary secara langsung.
 */
export async function getAdminSessionsKpiSummary(options = {}) {
  const queries = [
    { key: 'total', params: { page: 1, page_size: 1 } },
    {
      key: 'waiting_review',
      params: { page: 1, page_size: 1, status: 'scored', released: 'false' },
    },
    { key: 'released', params: { page: 1, page_size: 1, released: 'true' } },
    {
      key: 'in_progress',
      params: { page: 1, page_size: 1, status: 'in_progress' },
    },
  ];

  const results = await Promise.allSettled(
    queries.map(({ params }) =>
      getAdminSessions(params, { signal: options.signal })
    )
  );

  const summary = {
    total: null,
    waiting_review: null,
    released: null,
    in_progress: null,
  };
  let hasError = false;
  let aborted = false;

  results.forEach((result, index) => {
    const key = queries[index].key;
    if (result.status === 'fulfilled') {
      summary[key] =
        typeof result.value?.total === 'number' &&
        Number.isFinite(result.value.total)
          ? result.value.total
          : null;
    } else {
      if (result.reason?.name === 'AbortError') {
        aborted = true;
      } else {
        hasError = true;
      }
    }
  });

  if (aborted) {
    const abortError = new Error('Permintaan ringkasan KPI dibatalkan.');
    abortError.name = 'AbortError';
    throw abortError;
  }

  return { summary, hasError };
}

export async function getAdminSessionDetail(sessionId, options = {}) {
  const safeSessionId =
    typeof sessionId === 'string' ? sessionId.trim() : '';
  if (!safeSessionId || safeSessionId === 'undefined' || safeSessionId === 'null') {
    throw new SaneduApiError({
      status: 400,
      code: 'INVALID_INPUT',
      message: 'ID sesi tidak valid untuk dimuat.',
    });
  }

  const raw = await apiRequest(
    `/admin/sessions/${encodeURIComponent(safeSessionId)}`,
    { signal: options.signal }
  );
  const normalized = normalizeSessionDetail(raw, options.listContext);
  if (!normalized) {
    throw new SaneduApiError({
      status: 500,
      code: 'INVALID_RESPONSE',
      message: 'Respons detail sesi dari server tidak sesuai kontrak.',
    });
  }
  return normalized;
}

export async function regenerateSessionAi(sessionId) {
  const safeSessionId =
    typeof sessionId === 'string' ? sessionId.trim() : '';
  if (
    !safeSessionId ||
    safeSessionId === 'undefined' ||
    safeSessionId === 'null'
  ) {
    throw new SaneduApiError({
      status: 400,
      code: 'INVALID_INPUT',
      message: 'ID sesi tidak valid untuk generate ulang AI.',
    });
  }

  const res = await apiRequest(
    `/admin/sessions/${encodeURIComponent(safeSessionId)}/regenerate`,
    {
      method: 'POST',
    }
  );

  if (
    !res ||
    typeof res !== 'object' ||
    typeof res.recommendation_id !== 'string' ||
    !res.recommendation_id.trim()
  ) {
    throw new SaneduApiError({
      status: 500,
      code: 'INVALID_RESPONSE',
      message: 'Respons permintaan generate AI dari server tidak valid.',
    });
  }

  return {
    recommendation_id: res.recommendation_id.trim(),
    status:
      typeof res.status === 'string' && res.status.trim()
        ? res.status.trim()
        : 'pending',
  };
}

export async function reviewRecommendation(
  recommendationId,
  { status, final_text } = {}
) {
  const safeRecId =
    typeof recommendationId === 'string' ? recommendationId.trim() : '';
  if (!safeRecId || safeRecId === 'undefined' || safeRecId === 'null') {
    throw new SaneduApiError({
      status: 400,
      code: 'INVALID_INPUT',
      message: 'ID rekomendasi AI tidak valid untuk ditinjau.',
    });
  }

  if (!['approved', 'edited', 'rejected'].includes(status)) {
    throw new SaneduApiError({
      status: 422,
      code: 'INVALID_INPUT',
      message: 'Status review tidak valid.',
    });
  }

  const trimmedText = typeof final_text === 'string' ? final_text.trim() : '';
  if (
    status !== 'rejected' &&
    (trimmedText.length < 1 || trimmedText.length > 4000)
  ) {
    throw new SaneduApiError({
      status: 422,
      code: 'INVALID_INPUT',
      message: 'Teks akhir wajib diisi antara 1 hingga 4000 karakter.',
    });
  }

  const payload =
    status === 'rejected'
      ? { status: 'rejected' }
      : { status, final_text: trimmedText };
  const res = await apiRequest(
    `/admin/recommendations/${encodeURIComponent(safeRecId)}/review`,
    {
      method: 'POST',
      body: payload,
    }
  );

  if (
    !res ||
    typeof res !== 'object' ||
    typeof res.review_id !== 'string' ||
    !res.review_id.trim()
  ) {
    throw new SaneduApiError({
      status: 500,
      code: 'INVALID_RESPONSE',
      message: 'Respons penyimpanan tinjauan dari server tidak valid.',
    });
  }

  return {
    review_id: res.review_id.trim(),
    status: res.status || status,
    reviewed_at: res.reviewed_at || null,
  };
}

export async function releaseSessionResult(sessionId) {
  const safeSessionId =
    typeof sessionId === 'string' ? sessionId.trim() : '';
  if (
    !safeSessionId ||
    safeSessionId === 'undefined' ||
    safeSessionId === 'null'
  ) {
    throw new SaneduApiError({
      status: 400,
      code: 'INVALID_INPUT',
      message: 'ID sesi tidak valid untuk dirilis.',
    });
  }

  const res = await apiRequest(
    `/admin/sessions/${encodeURIComponent(safeSessionId)}/release`,
    {
      method: 'POST',
    }
  );

  if (
    !res ||
    typeof res !== 'object' ||
    typeof res.result_released_at !== 'string' ||
    !res.result_released_at.trim()
  ) {
    throw new SaneduApiError({
      status: 500,
      code: 'INVALID_RESPONSE',
      message: 'Respons rilis hasil dari server tidak valid.',
    });
  }

  return {
    session_id:
      typeof res.session_id === 'string' && res.session_id.trim()
        ? res.session_id.trim()
        : safeSessionId,
    result_released_at: res.result_released_at,
  };
}

export async function getUsers(
  { q = '', role = 'all', page = 1, page_size = 8 } = {},
  options = {}
) {
  const trimmedQ = typeof q === 'string' ? q.trim() : '';

  const raw = await apiRequest('/users', {
    params: {
      q: trimmedQ || undefined,
      role: role && role !== 'all' ? role : undefined,
      page,
      page_size,
    },
    signal: options.signal,
  });

  const rawData = Array.isArray(raw?.data) ? raw.data : [];
  const data = rawData.map(normalizeUserRecord).filter(Boolean);
  const metaPageSize =
    typeof raw?.meta?.page_size === 'number' && raw.meta.page_size > 0
      ? raw.meta.page_size
      : page_size;
  const metaTotal =
    typeof raw?.meta?.total === 'number' && Number.isFinite(raw.meta.total)
      ? raw.meta.total
      : data.length;
  const metaTotalPages = Math.max(
    1,
    typeof raw?.meta?.total_pages === 'number' && raw.meta.total_pages > 0
      ? raw.meta.total_pages
      : Math.ceil(metaTotal / metaPageSize)
  );
  const metaPage =
    typeof raw?.meta?.page === 'number' && raw.meta.page > 0
      ? raw.meta.page
      : page;

  return {
    data,
    meta: {
      page: metaPage,
      page_size: metaPageSize,
      total: metaTotal,
      total_pages: metaTotalPages,
    },
  };
}

export async function getUserById(userId, options = {}) {
  const safeUserId = typeof userId === 'string' ? userId.trim() : '';
  if (!safeUserId || safeUserId === 'undefined' || safeUserId === 'null') {
    throw new SaneduApiError({
      status: 400,
      code: 'INVALID_INPUT',
      message: 'ID pengguna tidak valid.',
    });
  }

  const raw = await apiRequest(`/users/${encodeURIComponent(safeUserId)}`, {
    signal: options.signal,
  });
  const normalized = normalizeUserRecord(raw);
  if (!normalized) {
    throw new SaneduApiError({
      status: 500,
      code: 'INVALID_RESPONSE',
      message: 'Respons detail pengguna dari server tidak sesuai kontrak.',
    });
  }
  return normalized;
}

export async function createUser({ full_name, email, role, password } = {}) {
  const normalizedEmail =
    typeof email === 'string' ? email.trim().toLowerCase() : '';
  const trimmedFullName =
    typeof full_name === 'string' ? full_name.trim() : '';
  const safePassword = typeof password === 'string' ? password : '';

  if (!normalizedEmail || normalizedEmail.length > 150) {
    throw new SaneduApiError({
      status: 422,
      code: 'INVALID_INPUT',
      message: 'Email wajib valid dan maksimal 150 karakter.',
    });
  }
  if (safePassword.length < 8 || safePassword.length > 128) {
    throw new SaneduApiError({
      status: 422,
      code: 'INVALID_INPUT',
      message: 'Kata sandi harus terdiri dari 8 hingga 128 karakter.',
    });
  }
  if (!['student', 'consultant'].includes(role)) {
    throw new SaneduApiError({
      status: 422,
      code: 'INVALID_INPUT',
      message: 'Peran pengguna harus student atau consultant.',
    });
  }
  if (trimmedFullName.length > 150) {
    throw new SaneduApiError({
      status: 422,
      code: 'INVALID_INPUT',
      message: 'Nama lengkap maksimal 150 karakter.',
    });
  }

  const body = {
    email: normalizedEmail,
    password: safePassword,
    role,
  };
  if (trimmedFullName) {
    body.full_name = trimmedFullName;
  }

  const raw = await apiRequest('/users', {
    method: 'POST',
    body,
  });
  const normalized = normalizeUserRecord(raw);
  if (!normalized) {
    throw new SaneduApiError({
      status: 500,
      code: 'INVALID_RESPONSE',
      message: 'Respons penambahan pengguna dari server tidak sesuai kontrak.',
    });
  }
  return normalized;
}

export async function updateUser(
  userId,
  { full_name, email, role, password } = {}
) {
  const safeUserId = typeof userId === 'string' ? userId.trim() : '';
  if (!safeUserId || safeUserId === 'undefined' || safeUserId === 'null') {
    throw new SaneduApiError({
      status: 400,
      code: 'INVALID_INPUT',
      message: 'ID pengguna tidak valid.',
    });
  }

  const body = {};

  if (typeof email === 'string' && email.trim()) {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail.length > 150) {
      throw new SaneduApiError({
        status: 422,
        code: 'INVALID_INPUT',
        message: 'Email maksimal 150 karakter.',
      });
    }
    body.email = normalizedEmail;
  }

  if (role !== undefined && role !== null && role !== '') {
    if (!['student', 'consultant'].includes(role)) {
      throw new SaneduApiError({
        status: 422,
        code: 'INVALID_INPUT',
        message: 'Peran pengguna harus student atau consultant.',
      });
    }
    body.role = role;
  }

  if (typeof password === 'string' && password.length > 0) {
    if (password.length < 8 || password.length > 128) {
      throw new SaneduApiError({
        status: 422,
        code: 'INVALID_INPUT',
        message: 'Kata sandi baru harus terdiri dari 8 hingga 128 karakter.',
      });
    }
    body.password = password;
  }

  if (typeof full_name === 'string' && full_name.trim()) {
    const trimmedName = full_name.trim();
    if (trimmedName.length > 150) {
      throw new SaneduApiError({
        status: 422,
        code: 'INVALID_INPUT',
        message: 'Nama lengkap maksimal 150 karakter.',
      });
    }
    body.full_name = trimmedName;
  }

  const raw = await apiRequest(`/users/${encodeURIComponent(safeUserId)}`, {
    method: 'PATCH',
    body,
  });
  const normalized = normalizeUserRecord(raw);
  if (!normalized) {
    throw new SaneduApiError({
      status: 500,
      code: 'INVALID_RESPONSE',
      message: 'Respons pembaruan pengguna dari server tidak sesuai kontrak.',
    });
  }
  return normalized;
}

export async function deleteUser(userId) {
  const safeUserId = typeof userId === 'string' ? userId.trim() : '';
  if (!safeUserId || safeUserId === 'undefined' || safeUserId === 'null') {
    throw new SaneduApiError({
      status: 400,
      code: 'INVALID_INPUT',
      message: 'ID pengguna tidak valid.',
    });
  }

  const res = await apiRequest(`/users/${encodeURIComponent(safeUserId)}`, {
    method: 'DELETE',
  });
  return {
    deleted: Boolean(res?.deleted ?? true),
    id: typeof res?.id === 'string' && res.id.trim() ? res.id.trim() : safeUserId,
  };
}

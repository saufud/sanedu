'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, LogOut, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { FullPageLoader } from '@/components/loading';
import { resolveUserDisplayName } from '@/lib/consultantFormatters';
import {
  SaneduApiError,
  USE_MOCK_API,
  clearAuthToken,
  createUser,
  deleteUser,
  getAdminSessionDetail,
  getAdminSessions,
  getAdminSessionsKpiSummary,
  getAuthMe,
  getAuthToken,
  getUserById,
  getUsers,
  notifyApiError,
  regenerateSessionAi,
  registerUnauthorizedHandler,
  releaseSessionResult,
  resetUnauthorizedRedirectState,
  reviewRecommendation,
  updateUser,
} from '@/lib/saneduApi';
import AdminSidebar from './AdminSidebar';
import AdminTopHeader from './AdminTopHeader';
import SessionDetailDrawer from './SessionDetailDrawer';
import SessionsModule from './SessionsModule';
import UsersModule from './UsersModule';

const DEFAULT_SESSION_FILTERS = {
  q: '',
  status: 'all',
  released: 'all',
  review_status: 'all',
  top_category: 'all',
  major: '',
  page: 1,
  page_size: 20,
};

const DEFAULT_USER_FILTERS = {
  q: '',
  role: 'all',
  page: 1,
  page_size: 8,
};

const UNAVAILABLE_SESSIONS_SUMMARY = {
  total: null,
  waiting_review: null,
  released: null,
  in_progress: null,
};

const AI_POLL_INTERVAL_MS = 3000;
const AI_POLL_MAX_ATTEMPTS = 40;
const AI_POLL_MAX_CONSECUTIVE_ERRORS = 3;

const AUTH_LOADING_MESSAGES = [
  'Memverifikasi sesi dan hak akses konsultan...',
  'Menghubungkan ke layanan autentikasi Sanedu...',
  'Menyiapkan ruang kerja konsultan...',
];

export default function AdminDashboard({
  initialAuthMe = null,
  initialSessionsResponse = null,
  initialUsersResponse = null,
} = {}) {
  const router = useRouter();

  // Auth & role guard states
  const [authStatus, setAuthStatus] = useState('checking');
  const [authError, setAuthError] = useState(null);
  const [authAttempt, setAuthAttempt] = useState(0);

  // Workspace navigation & shell states
  const [activeModule, setActiveModule] = useState('sessions');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(initialAuthMe);

  // Module 1: Sesi & Hasil Tes
  const [sessionFilters, setSessionFilters] = useState(DEFAULT_SESSION_FILTERS);
  const [sessions, setSessions] = useState(initialSessionsResponse?.items || []);
  const [sessionsMeta, setSessionsMeta] = useState({
    page: initialSessionsResponse?.page || 1,
    page_size: initialSessionsResponse?.page_size || 20,
    total: initialSessionsResponse?.total || 0,
    total_pages: initialSessionsResponse?.total_pages || 1,
  });
  const [sessionsSummary, setSessionsSummary] = useState(
    initialSessionsResponse?.summary || UNAVAILABLE_SESSIONS_SUMMARY
  );
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sessionsError, setSessionsError] = useState(null);

  // Slide-Over Detail Drawer states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isSavingReview, setIsSavingReview] = useState(false);
  const [isReleasing, setIsReleasing] = useState(false);
  const [aiPollingPausedReason, setAiPollingPausedReason] = useState(null);
  const [isRefreshingAiStatus, setIsRefreshingAiStatus] = useState(false);

  // Refs untuk mencegah race condition, duplicate submit, dan stale response saat drawer ditutup
  const sessionsAbortRef = useRef(null);
  const sessionsRequestIdRef = useRef(0);
  const sessionFiltersRef = useRef(sessionFilters);
  const summaryAbortRef = useRef(null);
  const detailAbortRef = useRef(null);
  const detailRequestIdRef = useRef(0);
  const lastOpenedSessionRef = useRef(null);
  const drawerOpenRef = useRef(false);
  const activeSessionIdRef = useRef(null);
  const regeneratingRef = useRef(false);
  const savingReviewRef = useRef(false);
  const releasingRef = useRef(false);
  const usersAbortRef = useRef(null);
  const usersRequestIdRef = useRef(0);
  const userFiltersRef = useRef(DEFAULT_USER_FILTERS);
  const deletingUserRef = useRef(false);

  // Module 2: Kelola Pengguna
  const [userFilters, setUserFilters] = useState(DEFAULT_USER_FILTERS);
  const [users, setUsers] = useState(initialUsersResponse?.data || []);
  const [usersMeta, setUsersMeta] = useState(
    initialUsersResponse?.meta || {
      page: 1,
      page_size: 8,
      total: 0,
      total_pages: 1,
    }
  );
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState(null);

  // Daftarkan handler redirect 401 UNAUTHORIZED ke /login melalui Next.js router
  useEffect(() => {
    return registerUnauthorizedHandler((targetPath) => {
      setCurrentUser(null);
      setAuthStatus('redirecting');
      router.replace(targetPath || '/login');
    });
  }, [router]);

  // Auth & Role Guard: verifikasi token & GET /api/v1/auth/me sebelum memuat konten/data sensitif
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function verifyConsultantSession() {
      setAuthStatus('checking');
      setAuthError(null);

      if (!USE_MOCK_API) {
        const token = getAuthToken();
        if (!token) {
          setCurrentUser(null);
          setAuthStatus('redirecting');
          router.replace('/login');
          return;
        }
      }

      try {
        const meRes = await getAuthMe({ signal });
        if (signal.aborted) return;

        const userId = meRes?.user_id ?? (USE_MOCK_API ? meRes?.id : null);
        if (!meRes || !userId || !meRes.role) {
          throw new SaneduApiError({
            status: 500,
            code: 'INVALID_RESPONSE',
            message: 'Respons identitas akun dari server tidak valid.',
          });
        }

        if (meRes.role === 'student') {
          setCurrentUser(null);
          setAuthStatus('redirecting');
          router.replace('/siswa/dashboard');
          return;
        }

        if (meRes.role !== 'consultant') {
          clearAuthToken();
          setCurrentUser(null);
          setAuthStatus('redirecting');
          router.replace('/login');
          return;
        }

        const participant =
          meRes.participant && typeof meRes.participant === 'object'
            ? meRes.participant
            : null;

        setCurrentUser({
          user_id: userId,
          role: meRes.role,
          email: meRes.email || '',
          participant,
          ...(USE_MOCK_API && meRes.full_name
            ? { full_name: meRes.full_name }
            : {}),
        });
        setAuthStatus('authenticated');
      } catch (error) {
        if (signal.aborted || error?.name === 'AbortError') return;

        if (error instanceof SaneduApiError && error.status === 401) {
          setCurrentUser(null);
          setAuthStatus('redirecting');
          return;
        }

        setAuthError({
          message:
            error?.message ||
            'Gagal memverifikasi sesi konsultan dengan server Sanedu.',
          code: error instanceof SaneduApiError ? error.code : null,
          requestId: error instanceof SaneduApiError ? error.request_id : null,
        });
        setAuthStatus('error');
      }
    }

    verifyConsultantSession();
    return () => {
      controller.abort();
    };
  }, [authAttempt, router]);

  const fetchSessionsSummary = useCallback(async () => {
    summaryAbortRef.current?.abort();
    const controller = new AbortController();
    summaryAbortRef.current = controller;

    setLoadingSummary(true);
    try {
      const { summary } = await getAdminSessionsKpiSummary({
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setSessionsSummary(summary);
    } catch (error) {
      if (controller.signal.aborted || error?.name === 'AbortError') return;
      setSessionsSummary(UNAVAILABLE_SESSIONS_SUMMARY);
    } finally {
      if (!controller.signal.aborted) {
        setLoadingSummary(false);
      }
    }
  }, []);

  const fetchSessions = useCallback(async (nextFilters) => {
    sessionsAbortRef.current?.abort();
    const controller = new AbortController();
    sessionsAbortRef.current = controller;
    const requestId = ++sessionsRequestIdRef.current;

    setLoadingSessions(true);
    setSessionsError(null);
    try {
      const res = await getAdminSessions(nextFilters, {
        signal: controller.signal,
      });
      if (controller.signal.aborted || requestId !== sessionsRequestIdRef.current) {
        return;
      }

      const pageSize = res.page_size || nextFilters.page_size || 20;
      const total = res.total ?? 0;
      setSessions(res.items || []);
      setSessionsMeta({
        page: res.page || 1,
        page_size: pageSize,
        total,
        total_pages:
          res.total_pages || Math.max(1, Math.ceil(total / pageSize)),
      });
      if (res.summary) {
        setSessionsSummary(res.summary);
        setLoadingSummary(false);
      }
    } catch (error) {
      if (controller.signal.aborted || error?.name === 'AbortError') return;
      if (requestId !== sessionsRequestIdRef.current) return;
      setSessions([]);
      setSessionsError(error?.message || 'Gagal memuat daftar sesi asesmen.');
      notifyApiError(error, 'Gagal memuat daftar sesi asesmen.');
    } finally {
      if (!controller.signal.aborted && requestId === sessionsRequestIdRef.current) {
        setLoadingSessions(false);
      }
    }
  }, []);

  const fetchUsers = useCallback(async (nextFilters) => {
    usersAbortRef.current?.abort();
    const controller = new AbortController();
    usersAbortRef.current = controller;
    const requestId = ++usersRequestIdRef.current;

    setLoadingUsers(true);
    setUsersError(null);
    try {
      const res = await getUsers(nextFilters, { signal: controller.signal });
      if (controller.signal.aborted || requestId !== usersRequestIdRef.current) {
        return;
      }
      setUsers(res.data || []);
      if (res.meta) {
        setUsersMeta(res.meta);
      }
    } catch (error) {
      if (controller.signal.aborted || error?.name === 'AbortError') return;
      if (requestId !== usersRequestIdRef.current) return;
      setUsers([]);
      setUsersError(error?.message || 'Gagal memuat daftar pengguna.');
      notifyApiError(error, 'Gagal memuat daftar pengguna.');
    } finally {
      if (!controller.signal.aborted && requestId === usersRequestIdRef.current) {
        setLoadingUsers(false);
      }
    }
  }, []);

  // Muat ringkasan KPI live setelah autentikasi konsultan terverifikasi
  useEffect(() => {
    if (authStatus !== 'authenticated') return undefined;
    const timer = setTimeout(() => {
      fetchSessionsSummary();
    }, 0);
    return () => {
      clearTimeout(timer);
      summaryAbortRef.current?.abort();
    };
  }, [authStatus, fetchSessionsSummary]);

  // Re-fetch sessions dengan debounce & abort stale request
  useEffect(() => {
    if (authStatus !== 'authenticated') return undefined;
    const debounceMs = sessionFilters.q ? 280 : 120;
    const timer = setTimeout(() => {
      fetchSessions(sessionFilters);
    }, debounceMs);
    return () => {
      clearTimeout(timer);
      sessionsAbortRef.current?.abort();
    };
  }, [authStatus, sessionFilters, fetchSessions]);

  // Jaga referensi filter terbaru agar callback polling/mutasi tidak stale
  useEffect(() => {
    sessionFiltersRef.current = sessionFilters;
  }, [sessionFilters]);

  useEffect(() => {
    userFiltersRef.current = userFilters;
  }, [userFilters]);

  // Bersihkan request detail & users saat unmount
  useEffect(() => {
    return () => {
      drawerOpenRef.current = false;
      activeSessionIdRef.current = null;
      detailAbortRef.current?.abort();
      usersAbortRef.current?.abort();
    };
  }, []);

  const polledSessionId = selectedSession?.session_id || null;
  const polledAiStatus = selectedSession?.ai?.latest_status || null;
  const isAiPollingActive =
    authStatus === 'authenticated' &&
    drawerOpen &&
    Boolean(polledSessionId) &&
    polledAiStatus === 'pending' &&
    !aiPollingPausedReason;

  // Polling bounded setiap 3 detik saat ai.latest_status === 'pending' dan drawer terbuka
  useEffect(() => {
    if (!isAiPollingActive || !polledSessionId) return undefined;

    let cancelled = false;
    let attempts = 0;
    let consecutiveErrors = 0;
    let timerId = null;
    let activeController = null;

    const scheduleNext = (delayMs) => {
      if (cancelled) return;
      timerId = setTimeout(runPollTick, delayMs);
    };

    const runPollTick = async () => {
      if (
        cancelled ||
        !drawerOpenRef.current ||
        activeSessionIdRef.current !== polledSessionId
      ) {
        return;
      }

      attempts += 1;
      const controller = new AbortController();
      activeController = controller;

      try {
        const listContext =
          lastOpenedSessionRef.current?.sessionId === polledSessionId
            ? lastOpenedSessionRef.current.listItem
            : null;
        const fresh = await getAdminSessionDetail(polledSessionId, {
          signal: controller.signal,
          listContext,
        });

        if (
          cancelled ||
          controller.signal.aborted ||
          !drawerOpenRef.current ||
          activeSessionIdRef.current !== polledSessionId
        ) {
          return;
        }

        consecutiveErrors = 0;
        setSelectedSession(fresh);

        const nextStatus = fresh.ai?.latest_status;
        if (nextStatus === 'ready') {
          toast.success('Draf analisis AI telah siap ditinjau.');
          fetchSessions(sessionFiltersRef.current);
          return;
        }

        if (nextStatus === 'failed') {
          const errCode = fresh.ai?.error_code || 'AI_GENERATION_FAILED';
          toast.error(`Proses generate AI gagal (${errCode}).`);
          fetchSessions(sessionFiltersRef.current);
          return;
        }

        if (attempts >= AI_POLL_MAX_ATTEMPTS) {
          setAiPollingPausedReason(
            'Proses AI membutuhkan waktu lebih lama dari biasanya. Klik Periksa Status untuk mengecek kembali.'
          );
          return;
        }

        scheduleNext(AI_POLL_INTERVAL_MS);
      } catch (error) {
        if (
          cancelled ||
          controller.signal.aborted ||
          error?.name === 'AbortError'
        ) {
          return;
        }

        if (error instanceof SaneduApiError && error.status === 401) {
          return;
        }

        consecutiveErrors += 1;
        if (consecutiveErrors >= AI_POLL_MAX_CONSECUTIVE_ERRORS) {
          setAiPollingPausedReason(
            error instanceof SaneduApiError && error.code === 'RATE_LIMITED'
              ? 'Pemantauan otomatis dijeda sementara karena batas permintaan API tercapai.'
              : 'Pemantauan otomatis dijeda karena gangguan koneksi ke server.'
          );
          return;
        }

        const backoffMs =
          error instanceof SaneduApiError && error.code === 'RATE_LIMITED'
            ? Math.min(24000, 6000 * 2 ** (consecutiveErrors - 1))
            : Math.min(20000, 5000 * 2 ** (consecutiveErrors - 1));
        scheduleNext(backoffMs);
      }
    };

    scheduleNext(AI_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (timerId !== null) clearTimeout(timerId);
      activeController?.abort();
    };
  }, [isAiPollingActive, polledSessionId, fetchSessions]);

  // Re-fetch users hanya setelah autentikasi terverifikasi & saat berpindah ke tab users
  useEffect(() => {
    if (authStatus !== 'authenticated' || activeModule !== 'users') {
      return undefined;
    }
    const debounceMs = userFilters.q ? 280 : 120;
    const timer = setTimeout(() => {
      fetchUsers(userFilters);
    }, debounceMs);
    return () => {
      clearTimeout(timer);
      usersAbortRef.current?.abort();
    };
  }, [authStatus, activeModule, userFilters, fetchUsers]);

  // Tutup mobile drawer dengan Escape
  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileNavOpen]);

  const handleOpenSessionDetail = useCallback(async (sessionId, listItem = null) => {
    if (typeof sessionId !== 'string' || !sessionId.trim()) {
      toast.error('ID sesi tidak valid untuk dibuka.');
      return;
    }

    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;
    const requestId = ++detailRequestIdRef.current;
    lastOpenedSessionRef.current = { sessionId, listItem };
    drawerOpenRef.current = true;
    activeSessionIdRef.current = sessionId;

    setDrawerOpen(true);
    setLoadingDetail(true);
    setDetailError(null);
    setAiPollingPausedReason(null);
    setSelectedSession(null);

    try {
      const detail = await getAdminSessionDetail(sessionId, {
        signal: controller.signal,
        listContext: listItem,
      });
      if (
        controller.signal.aborted ||
        requestId !== detailRequestIdRef.current ||
        !drawerOpenRef.current ||
        activeSessionIdRef.current !== sessionId
      ) {
        return;
      }
      setSelectedSession(detail);
    } catch (error) {
      if (controller.signal.aborted || error?.name === 'AbortError') return;
      if (
        requestId !== detailRequestIdRef.current ||
        !drawerOpenRef.current ||
        activeSessionIdRef.current !== sessionId
      ) {
        return;
      }
      setDetailError(error?.message || 'Gagal memuat detail sesi asesmen.');
      notifyApiError(error, 'Gagal memuat detail sesi.');
    } finally {
      if (!controller.signal.aborted && requestId === detailRequestIdRef.current) {
        setLoadingDetail(false);
      }
    }
  }, []);

  const handleCloseDetailDrawer = useCallback(() => {
    drawerOpenRef.current = false;
    activeSessionIdRef.current = null;
    detailAbortRef.current?.abort();
    setDrawerOpen(false);
    setDetailError(null);
    setAiPollingPausedReason(null);
  }, []);

  const handleRetrySessionDetail = useCallback(() => {
    const target = lastOpenedSessionRef.current;
    if (target?.sessionId) {
      handleOpenSessionDetail(target.sessionId, target.listItem);
    }
  }, [handleOpenSessionDetail]);

  const refetchSessionDetailAfterMutation = useCallback(
    async (sessionId, listContext = null) => {
      if (
        !sessionId ||
        !drawerOpenRef.current ||
        activeSessionIdRef.current !== sessionId
      ) {
        return { ok: false, skipped: true };
      }

      detailAbortRef.current?.abort();
      const controller = new AbortController();
      detailAbortRef.current = controller;
      const requestId = ++detailRequestIdRef.current;

      try {
        const fresh = await getAdminSessionDetail(sessionId, {
          signal: controller.signal,
          listContext,
        });
        if (
          controller.signal.aborted ||
          requestId !== detailRequestIdRef.current ||
          !drawerOpenRef.current ||
          activeSessionIdRef.current !== sessionId
        ) {
          return { ok: false, skipped: true };
        }
        setSelectedSession(fresh);
        setDetailError(null);
        return { ok: true, skipped: false, detail: fresh };
      } catch (error) {
        if (controller.signal.aborted || error?.name === 'AbortError') {
          return { ok: false, skipped: true };
        }
        return { ok: false, skipped: false, error };
      }
    },
    []
  );

  const handleRefreshAiStatus = useCallback(async () => {
    const targetId = activeSessionIdRef.current;
    if (!targetId || isRefreshingAiStatus) return;

    setIsRefreshingAiStatus(true);
    setAiPollingPausedReason(null);
    try {
      const listContext =
        lastOpenedSessionRef.current?.sessionId === targetId
          ? lastOpenedSessionRef.current.listItem
          : null;
      const result = await refetchSessionDetailAfterMutation(
        targetId,
        listContext
      );
      if (result.ok) {
        const nextStatus = result.detail?.ai?.latest_status;
        if (nextStatus === 'ready') {
          toast.success('Draf analisis AI telah siap ditinjau.');
          fetchSessions(sessionFiltersRef.current);
        } else if (nextStatus === 'failed') {
          toast.error(
            `Proses generate AI gagal (${result.detail?.ai?.error_code || 'AI_GENERATION_FAILED'}).`
          );
          fetchSessions(sessionFiltersRef.current);
        } else if (nextStatus === 'pending') {
          toast.info('AI masih memproses draf analisis...');
        } else {
          toast.info('Draf analisis AI belum tersedia.');
        }
      } else if (!result.skipped) {
        notifyApiError(result.error, 'Gagal memeriksa status terbaru AI.');
      }
    } finally {
      setIsRefreshingAiStatus(false);
    }
  }, [isRefreshingAiStatus, refetchSessionDetailAfterMutation, fetchSessions]);

  const handleRegenerateAi = async (sessionId) => {
    if (regeneratingRef.current || !sessionId) return false;
    regeneratingRef.current = true;
    setIsRegenerating(true);
    setAiPollingPausedReason(null);

    try {
      const hasExistingReview = Boolean(selectedSession?.review);
      await regenerateSessionAi(sessionId);

      const nextListContext = { review_outdated: hasExistingReview };
      if (lastOpenedSessionRef.current?.sessionId === sessionId) {
        lastOpenedSessionRef.current = {
          sessionId,
          listItem: {
            ...(lastOpenedSessionRef.current.listItem || {}),
            ...nextListContext,
          },
        };
      }

      const refetch = await refetchSessionDetailAfterMutation(
        sessionId,
        nextListContext
      );

      if (refetch.ok) {
        const nextStatus = refetch.detail?.ai?.latest_status;
        if (nextStatus === 'pending') {
          toast.info(
            'Permintaan generate ulang AI diterima dan sedang diproses...'
          );
        } else if (nextStatus === 'failed') {
          const errCode =
            refetch.detail?.ai?.error_code || 'AI_GENERATION_FAILED';
          toast.error(`Proses generate AI gagal (${errCode}).`);
        } else if (nextStatus === 'ready') {
          toast.success('Draf analisis AI berhasil diperbarui.');
        } else {
          toast.info(
            'Permintaan generate ulang AI diterima dan sedang diproses.'
          );
        }
      } else if (refetch.skipped) {
        toast.info(
          'Permintaan generate ulang AI diterima dan sedang diproses.'
        );
      } else {
        toast.warning(
          'Permintaan generate AI berhasil diterima, namun detail sesi terbaru belum dapat dimuat. Silakan muat ulang.'
        );
      }

      fetchSessions(sessionFiltersRef.current);
      return true;
    } catch (error) {
      notifyApiError(error, 'Gagal melakukan generate ulang AI.');
      return false;
    } finally {
      regeneratingRef.current = false;
      setIsRegenerating(false);
    }
  };

  const handleSaveReview = async (recommendationId, payload) => {
    if (savingReviewRef.current || !recommendationId) return false;
    const targetSessionId =
      activeSessionIdRef.current || selectedSession?.session_id || null;

    savingReviewRef.current = true;
    setIsSavingReview(true);

    try {
      await reviewRecommendation(recommendationId, payload);

      const labelMap = {
        approved: 'Draf disetujui dan tinjauan disimpan.',
        edited: 'Teks akhir hasil suntingan berhasil disimpan.',
        rejected: 'Draf ditandai ditolak.',
      };

      if (targetSessionId) {
        if (lastOpenedSessionRef.current?.sessionId === targetSessionId) {
          lastOpenedSessionRef.current = {
            sessionId: targetSessionId,
            listItem: {
              ...(lastOpenedSessionRef.current.listItem || {}),
              review_outdated: false,
            },
          };
        }

        const refetch = await refetchSessionDetailAfterMutation(
          targetSessionId,
          { review_outdated: false }
        );

        if (!refetch.ok && !refetch.skipped) {
          toast.warning(
            'Tinjauan berhasil disimpan di server, namun detail sesi terbaru belum dapat dimuat. Silakan muat ulang.'
          );
        } else {
          toast.success(labelMap[payload.status] || 'Tinjauan berhasil disimpan.');
        }
      } else {
        toast.success(labelMap[payload.status] || 'Tinjauan berhasil disimpan.');
      }

      fetchSessions(sessionFiltersRef.current);
      fetchSessionsSummary();
      return true;
    } catch (error) {
      notifyApiError(error, 'Gagal menyimpan tinjauan konsultan.');
      return false;
    } finally {
      savingReviewRef.current = false;
      setIsSavingReview(false);
    }
  };

  const handleReleaseSession = async (sessionId) => {
    if (releasingRef.current || !sessionId) return false;
    releasingRef.current = true;
    setIsReleasing(true);

    try {
      const releaseRes = await releaseSessionResult(sessionId);

      const refetch = await refetchSessionDetailAfterMutation(sessionId);
      if (!refetch.ok && !refetch.skipped) {
        if (
          drawerOpenRef.current &&
          activeSessionIdRef.current === sessionId
        ) {
          setSelectedSession((prev) =>
            prev && prev.session_id === sessionId
              ? {
                  ...prev,
                  status: 'reviewed',
                  result_released_at: releaseRes.result_released_at,
                }
              : prev
          );
        }
        toast.warning(
          'Hasil asesmen berhasil dirilis, namun detail sesi terbaru belum dapat dimuat. Silakan muat ulang.'
        );
      } else {
        toast.success('Hasil asesmen berhasil dirilis ke akun siswa.');
      }

      fetchSessions(sessionFiltersRef.current);
      fetchSessionsSummary();
      return true;
    } catch (error) {
      notifyApiError(error, 'Gagal merilis hasil ke siswa.');
      return false;
    } finally {
      releasingRef.current = false;
      setIsReleasing(false);
    }
  };

  const handleFetchUserDetail = useCallback(async (userId, signal) => {
    return getUserById(userId, { signal });
  }, []);

  const handleCreateUser = async (payload) => {
    try {
      const created = await createUser(payload);
      toast.success(
        `Akun ${resolveUserDisplayName(created)} berhasil ditambahkan.`
      );
      const current = userFiltersRef.current;
      if (current.page !== 1) {
        setUserFilters((prev) => ({ ...prev, page: 1 }));
      } else {
        await fetchUsers({ ...current, page: 1 });
      }
      return created;
    } catch (error) {
      notifyApiError(error, 'Gagal menambahkan pengguna baru.');
      throw error;
    }
  };

  const handleUpdateUser = async (userId, payload) => {
    try {
      const updated = await updateUser(userId, payload);
      toast.success(
        `Data ${resolveUserDisplayName(updated)} berhasil diperbarui.`
      );
      await fetchUsers(userFiltersRef.current);
      return updated;
    } catch (error) {
      notifyApiError(error, 'Gagal memperbarui data pengguna.');
      throw error;
    }
  };

  const handleDeleteUser = async (userId) => {
    if (deletingUserRef.current || !userId) return;
    deletingUserRef.current = true;
    try {
      await deleteUser(userId);
      toast.success('Akun pengguna berhasil dihapus.');
      const current = userFiltersRef.current;
      if (users.length <= 1 && current.page > 1) {
        setUserFilters((prev) => ({ ...prev, page: prev.page - 1 }));
      } else {
        await fetchUsers(current);
      }
    } catch (error) {
      notifyApiError(error, 'Gagal menghapus akun pengguna.');
      throw error;
    } finally {
      deletingUserRef.current = false;
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    resetUnauthorizedRedirectState();
    setCurrentUser(null);
    setAuthStatus('redirecting');
    toast.success('Berhasil keluar dari sesi konsultan.');
    router.replace('/login');
  };

  if (authStatus === 'checking' || authStatus === 'redirecting') {
    return (
      <FullPageLoader
        title="Menyiapkan Ruang Kerja Konsultan"
        messages={AUTH_LOADING_MESSAGES}
      />
    );
  }

  if (authStatus === 'error') {
    return (
      <main className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#FAFAFC] p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
        />
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-7 text-center shadow-lg shadow-blue-900/5">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertCircle aria-hidden="true" className="size-6" />
          </div>
          <h1 className="mt-4 text-base font-bold text-[#0A1931]">
            Gagal Memuat Ruang Kerja Konsultan
          </h1>
          <p role="alert" className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
            {authError?.message ||
              'Tidak dapat memverifikasi sesi konsultan saat ini.'}
          </p>
          {(authError?.code || authError?.requestId) && (
            <p className="mt-2 font-mono text-[11px] text-[#64748B]">
              {[
                authError?.code ? `Kode: ${authError.code}` : null,
                authError?.requestId ? `ID: ${authError.requestId}` : null,
              ]
                .filter(Boolean)
                .join(' • ')}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setAuthAttempt((value) => value + 1)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0055CC] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#003F99]"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              <span>Coba Lagi</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0A1931] transition-colors hover:bg-slate-50"
            >
              <LogOut aria-hidden="true" className="size-4" />
              <span>Kembali ke Login</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh bg-[#FAFAFC] text-[#0A1931]">
      {/* Sidebar Kiri Desktop */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between overflow-y-auto border-r border-slate-200/80 bg-white lg:flex">
        <AdminSidebar
          activeModule={activeModule}
          onModuleChange={setActiveModule}
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      </aside>

      {/* Main Content Area with Subtle Dot-Grid Background */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#FAFAFC] bg-[radial-gradient(#cbd5e180_1px,transparent_1px)] bg-size-[24px_24px]">
        <AdminTopHeader
          activeModule={activeModule}
          navigationOpen={mobileNavOpen}
          onOpenNavigation={() => setMobileNavOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {activeModule === 'sessions' ? (
            <SessionsModule
              sessions={sessions}
              meta={sessionsMeta}
              summary={sessionsSummary}
              summaryLoading={loadingSummary}
              loading={loadingSessions}
              error={sessionsError}
              filters={sessionFilters}
              onFiltersChange={setSessionFilters}
              onResetFilters={() => setSessionFilters(DEFAULT_SESSION_FILTERS)}
              onRetry={() => {
                fetchSessions(sessionFilters);
                fetchSessionsSummary();
              }}
              onPageChange={(nextPage) =>
                setSessionFilters((prev) => ({ ...prev, page: nextPage }))
              }
              onOpenDetail={handleOpenSessionDetail}
            />
          ) : (
            <UsersModule
              users={users}
              meta={usersMeta}
              loading={loadingUsers}
              error={usersError}
              filters={userFilters}
              onFiltersChange={setUserFilters}
              onRetry={() => fetchUsers(userFilters)}
              onPageChange={(nextPage) =>
                setUserFilters((prev) => ({ ...prev, page: nextPage }))
              }
              onFetchUserDetail={handleFetchUserDetail}
              onCreateUser={handleCreateUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
            />
          )}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          id="admin-mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi konsultan"
          className="fixed inset-0 z-40 flex bg-[#0A1931]/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="h-full w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white shadow-2xl"
          >
            <AdminSidebar
              activeModule={activeModule}
              onModuleChange={setActiveModule}
              currentUser={currentUser}
              onLogout={handleLogout}
              onClose={() => setMobileNavOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Slide-Over Detail Sesi & Ruang Kerja Konsultan */}
      <SessionDetailDrawer
        open={drawerOpen}
        loading={loadingDetail}
        error={detailError}
        session={selectedSession}
        isRegenerating={isRegenerating}
        isSavingReview={isSavingReview}
        isReleasing={isReleasing}
        isAiPolling={isAiPollingActive}
        aiPollingPausedReason={aiPollingPausedReason}
        isRefreshingAiStatus={isRefreshingAiStatus}
        onClose={handleCloseDetailDrawer}
        onRetry={handleRetrySessionDetail}
        onRefreshAiStatus={handleRefreshAiStatus}
        onRegenerate={handleRegenerateAi}
        onSaveReview={handleSaveReview}
        onRelease={handleReleaseSession}
      />
    </div>
  );
}

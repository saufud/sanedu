'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { FullPageLoader } from '@/components/loading';
import { apiErrorMessage, clearAuthToken, getAuthToken } from '@/lib/axios';
import { getStudentAccount } from '@/lib/studentApi';

export default function StudentData({
  load,
  children,
  dataFallback = null,
  loadingTitle,
  loadingMessages,
}) {
  const router = useRouter();
  const [request, setRequest] = useState({ status: 'authenticating' });
  const [attempt, setAttempt] = useState(0);
  const hasDataFallback = Boolean(dataFallback);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadData() {
      if (!getAuthToken()) {
        router.replace('/login');
        return;
      }

      try {
        const account = await getStudentAccount(signal);
        if (signal.aborted) return;

        if (account.role !== 'student') {
          router.replace('/admin/dashboard');
          return;
        }

        if (hasDataFallback) {
          setRequest({ status: 'loading-data', account });
        }

        const data = await load(signal);
        if (!signal.aborted) {
          setRequest({ status: 'ready', account, data });
        }
      } catch (error) {
        if (signal.aborted) return;
        if (error.response?.status === 401) {
          clearAuthToken();
          router.replace('/login');
          return;
        }
        setRequest({
          status: 'error',
          error: apiErrorMessage(
            error,
            error.isAxiosError ? 'Data gagal dimuat.' : error.message
          ),
        });
      }
    }

    loadData();
    return () => controller.abort();
  }, [load, attempt, router, hasDataFallback]);

  if (request.status === 'ready') {
    return children(request.data, request.account);
  }

  if (request.status === 'loading-data' && dataFallback) {
    return dataFallback;
  }

  if (request.status === 'error') {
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
            Gagal Memuat Data
          </h1>
          <p role="alert" className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
            {request.error}
          </p>
          <button
            type="button"
            className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0055CC] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#003F99]"
            onClick={() => {
              setRequest({ status: 'authenticating' });
              setAttempt((value) => value + 1);
            }}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            <span>Coba Lagi</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <FullPageLoader title={loadingTitle} messages={loadingMessages} />
  );
}

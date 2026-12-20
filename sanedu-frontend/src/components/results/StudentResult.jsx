'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  Clock,
  FileCheck2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import DashboardFooter from '@/components/dashboard/DashboardFooter';
import StudentData from '@/components/dashboard/StudentData';
import { apiErrorMessage, clearAuthToken } from '@/lib/axios';
import { getStudentResult } from '@/lib/studentApi';
import { cn } from '@/lib/utils';
import AnalysisReportView from './AnalysisReportView';
import ResultNavbar from './ResultNavbar';

const RIASEC_ORDER = ['R', 'I', 'A', 'S', 'E', 'C'];

const releaseDateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

function formatReleaseDate(value) {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return releaseDateFormat.format(parsed);
}

function asPercentage(score) {
  if (!score || !Number.isFinite(score.max_score) || score.max_score <= 0) {
    return 0;
  }
  return Math.min(
    100,
    Math.max(0, Math.round((score.score / score.max_score) * 100))
  );
}

function buildReport(result, account) {
  const scores = Array.isArray(result?.scores) ? result.scores : [];
  const interests = scores.filter((score) => score.domain === 'interest');
  const topInterests = interests.filter((score) => score.is_top);

  const participantName =
    result?.participant?.full_name ||
    account?.participant?.full_name ||
    account?.email ||
    'Peserta Sanedu';
  const participantCode =
    result?.participant?.participant_code ||
    account?.participant?.participant_code ||
    '-';

  return {
    reportMeta: {
      id: participantCode,
      releasedAt: formatReleaseDate(result?.released_at),
    },
    studentProfile: {
      name: participantName,
      participantCode,
    },
    hollandSummary: {
      code: RIASEC_ORDER.filter((code) =>
        topInterests.some((score) => score.category === code)
      ).join(''),
      title: 'Laporan Pemetaan Bakat & Minat',
    },
    riasecDimensions: RIASEC_ORDER.flatMap((code, index) => {
      const score = interests.find((item) => item.category === code);
      if (!score) return [];
      return [
        {
          code: score.category,
          category: score.category,
          name: score.name || score.category,
          score: asPercentage(score),
          rawScore: score.score,
          maxScore: score.max_score,
          isTop: score.is_top === true,
          angleDeg: -90 + index * 60,
        },
      ];
    }),
    scores,
    recommendationText: result?.recommendation?.text || '',
  };
}

const REVIEW_STEPS = [
  { id: 'received', label: 'Jawaban Diterima', state: 'completed' },
  { id: 'review', label: 'Tinjauan Konsultan', state: 'active' },
  { id: 'released', label: 'Hasil Dirilis', state: 'waiting' },
];

function PendingReviewView({
  studentName,
  hasSubmission,
  apiMessage,
  isRefreshing,
  feedback,
  onRefresh,
  dashboardHref = '/siswa/dashboard',
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FAFAFC]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(235,243,255,0.55)_0%,rgba(250,250,252,0)_75%)]"
      />

      <ResultNavbar dashboardHref={dashboardHref} showShare={false} />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        <section
          aria-labelledby="pending-result-title"
          className="mx-auto w-full max-w-2xl rounded-[28px] border border-slate-200/80 bg-white p-8 text-center shadow-sm sm:p-10"
        >
          {/* Ikon & Pill Status */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF3FF] text-[#0055CC]">
            {hasSubmission ? (
              <FileCheck2 className="size-6" aria-hidden="true" />
            ) : (
              <Clock className="size-6" aria-hidden="true" />
            )}
          </div>

          <div className="mt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-700">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {hasSubmission
                  ? 'Dalam Tinjauan Konsultan'
                  : 'Asesmen Belum Dikirim'}
              </span>
            </span>
          </div>

          {/* Judul & Pesan */}
          <h1
            id="pending-result-title"
            className="mt-4 text-2xl font-bold tracking-tight text-[#0A1931]"
          >
            Laporan Hasil Asesmen
          </h1>

          <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
            {hasSubmission
              ? `Halo, ${studentName}. Jawabanmu sudah kami terima dan saat ini sedang ditinjau oleh konsultan Sanedu.`
              : `Halo, ${studentName}. Selesaikan dan kirim seluruh tahapan asesmen terlebih dahulu agar konsultan Sanedu dapat menyusun laporan hasilmu.`}
          </p>

          {hasSubmission && apiMessage && (
            <p className="mx-auto mt-4 max-w-lg rounded-2xl border border-slate-200/75 bg-[#FAFAFC] px-4 py-2.5 text-xs leading-relaxed text-[#64748B]">
              {apiMessage}
            </p>
          )}

          {/* Stepper Progres 3 Langkah Horizontal */}
          {hasSubmission && (
            <div
              aria-label="Tahapan pemrosesan hasil asesmen"
              className="mt-8 rounded-2xl border border-slate-200/75 bg-[#FAFAFC] px-4 py-5 sm:px-6"
            >
              <ol className="grid grid-cols-3 items-start gap-2 sm:gap-4">
                {REVIEW_STEPS.map((step, index) => {
                  const isCompleted = step.state === 'completed';
                  const isActive = step.state === 'active';
                  const isLast = index === REVIEW_STEPS.length - 1;

                  return (
                    <li
                      key={step.id}
                      className="relative flex flex-col items-center text-center"
                    >
                      {/* Garis penghubung antar langkah */}
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            'pointer-events-none absolute top-4 left-[calc(50%+22px)] right-[calc(-50%+22px)] h-0.5 rounded-full',
                            isCompleted ? 'bg-[#059669]/60' : 'bg-slate-200'
                          )}
                        />
                      )}

                      <span className="relative flex size-8 items-center justify-center">
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="sanedu-soft-ping absolute inset-0 rounded-full bg-[#0055CC]/25"
                          />
                        )}
                        <span
                          className={cn(
                            'relative z-10 flex size-8 items-center justify-center rounded-full border text-xs font-bold',
                            isCompleted &&
                              'border-emerald-200 bg-[#ECFDF5] text-[#059669]',
                            isActive &&
                              'border-[#0055CC] bg-[#0055CC] text-white shadow-xs ring-4 ring-[#EBF3FF]',
                            !isCompleted &&
                              !isActive &&
                              'border-slate-200 bg-white text-slate-400'
                          )}
                        >
                          {isCompleted ? (
                            <Check
                              className="size-4 stroke-[2.5]"
                              aria-hidden="true"
                            />
                          ) : isActive ? (
                            <Clock className="size-3.5" aria-hidden="true" />
                          ) : (
                            <Lock className="size-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </span>

                      <span
                        className={cn(
                          'mt-2.5 text-[11px] leading-snug font-semibold sm:text-xs',
                          isCompleted && 'text-[#059669]',
                          isActive && 'text-[#0A1931]',
                          !isCompleted && !isActive && 'text-[#64748B]'
                        )}
                      >
                        {step.label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Feedback pembaruan status */}
          {feedback && (
            <p
              role="status"
              aria-live="polite"
              className={cn(
                'mt-4 text-xs font-medium',
                feedback.tone === 'error'
                  ? 'text-rose-600'
                  : 'text-[#0055CC]'
              )}
            >
              {feedback.text}
            </p>
          )}

          {/* Tombol Aksi */}
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {hasSubmission && (
              <button
                type="button"
                disabled={isRefreshing}
                onClick={onRefresh}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0055CC] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#003F99] disabled:cursor-wait disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:w-auto"
              >
                <RefreshCw
                  className={cn(
                    'size-4 shrink-0',
                    isRefreshing && 'animate-spin'
                  )}
                  aria-hidden="true"
                />
                <span>
                  {isRefreshing ? 'Memperbarui Status...' : 'Perbarui Status'}
                </span>
              </button>
            )}

            <Link
              href={dashboardHref}
              className={cn(
                'inline-flex w-full items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:w-auto',
                hasSubmission
                  ? 'border border-slate-200 text-[#0A1931] hover:bg-slate-50'
                  : 'bg-[#0055CC] text-white shadow-sm hover:bg-[#003F99]'
              )}
            >
              Kembali ke Beranda Tes
            </Link>
          </div>
        </section>
      </main>

      <DashboardFooter dashboardHref={dashboardHref} />
    </div>
  );
}

function StudentResultContent({ initialResult, account }) {
  const router = useRouter();
  const [result, setResult] = useState(initialResult);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const showTimedFeedback = (nextFeedback) => {
    setFeedback(nextFeedback);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback(null);
    }, 3500);
  };

  const handleRefreshStatus = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setFeedback(null);

    const startedAt = Date.now();
    try {
      const latestResult = await getStudentResult();
      const elapsed = Date.now() - startedAt;
      if (elapsed < 450) {
        await new Promise((resolve) => setTimeout(resolve, 450 - elapsed));
      }

      setResult(latestResult);
      if (!latestResult?.released) {
        showTimedFeedback({
          tone: 'info',
          text: 'Status telah diperbarui. Hasil asesmenmu masih dalam tinjauan konsultan.',
        });
      }
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuthToken();
        router.replace('/login');
        return;
      }
      showTimedFeedback({
        tone: 'error',
        text: apiErrorMessage(
          error,
          'Gagal memperbarui status hasil. Coba lagi sebentar.'
        ),
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Kondisi B: Hasil sudah dirilis — langsung tampil penuh tanpa layar perantara
  if (result?.released) {
    return <AnalysisReportView report={buildReport(result, account)} />;
  }

  // Kondisi A: Hasil belum dirilis (released === false) atau sesi belum dikirim
  const studentName =
    account?.participant?.full_name || account?.email || 'Siswa';
  const sanitizedApiMessage =
    typeof result?.message === 'string' ? result.message.trim() : '';

  return (
    <PendingReviewView
      studentName={studentName}
      hasSubmission={Boolean(result)}
      apiMessage={sanitizedApiMessage}
      isRefreshing={isRefreshing}
      feedback={feedback}
      onRefresh={handleRefreshStatus}
    />
  );
}

const RESULT_LOADING_MESSAGES = [
  'Menyiapkan laporan pemetaan bakat dan minat...',
  'Menyelaraskan data profil dan status tinjauan konsultan...',
  'Memuat instrumen pemetaan minat RIASEC...',
];

export default function StudentResult() {
  return (
    <StudentData
      load={getStudentResult}
      loadingTitle="Menyiapkan Laporan Hasil Asesmen"
      loadingMessages={RESULT_LOADING_MESSAGES}
    >
      {(result, account) => (
        <StudentResultContent initialResult={result} account={account} />
      )}
    </StudentData>
  );
}

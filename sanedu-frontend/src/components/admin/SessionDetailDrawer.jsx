'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  Cpu,
  FileEdit,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  REVIEW_STATUS_META,
  SESSION_STATUS_META,
  buildFinalTextFromDraft,
  computeScorePercentage,
  deriveTopCategories,
  extractSessionReview,
  formatDateTime,
  formatShortDate,
  parseAiDraft,
} from '@/lib/consultantFormatters';
import { SANEDU_ERROR_MESSAGES } from '@/lib/saneduApi';
import { SessionDetailSkeleton } from '@/components/loading';
import { cn } from '@/lib/utils';

const MAX_FINAL_TEXT_LENGTH = 4000;

const REVIEW_DECISION_OPTIONS = [
  {
    value: 'approved',
    label: 'Setujui Draf',
    description: 'Gunakan draf AI dengan verifikasi konsultan.',
    icon: CheckCircle2,
  },
  {
    value: 'edited',
    label: 'Sunting Teks Akhir',
    description: 'Sesuaikan kalimat interpretasi & rekomendasi.',
    icon: FileEdit,
  },
  {
    value: 'rejected',
    label: 'Tolak Draf',
    description: 'Tandai draf kurang tepat untuk digenerate ulang.',
    icon: XCircle,
  },
];

function ScoreDomainGroup({ title, subtitle, icon: Icon, scores }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-[#FAFAFC]/70 p-4">
      <div className="mb-3.5 flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#EBF3FF] text-[#0055CC]">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <div>
          <h4 className="text-sm font-bold text-[#0A1931]">{title}</h4>
          <p className="text-[11px] text-[#64748B]">{subtitle}</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {scores.map((item) => {
          const pct = computeScorePercentage(item.score, item.max_score);
          return (
            <div
              key={`${item.domain}-${item.category}`}
              className={cn(
                'rounded-xl border px-3 py-2.5 transition-colors',
                item.is_top
                  ? 'border-[#0055CC]/35 bg-[#EBF3FF]/55'
                  : 'border-slate-200/70 bg-white'
              )}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate font-semibold text-[#0A1931]">
                    {item.name}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#64748B]">
                    {item.category}
                  </span>
                  {item.is_top && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0055CC] px-2 py-0.5 text-[10px] font-bold text-white">
                      Top
                    </span>
                  )}
                </div>
                <div className="shrink-0 font-semibold text-[#0A1931] tabular-nums">
                  {item.score}{' '}
                  <span className="font-normal text-[#64748B]">
                    / {item.max_score}
                  </span>{' '}
                  <span className="ml-1 font-bold text-[#0055CC]">({pct}%)</span>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80"
              >
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-300',
                    item.is_top ? 'bg-[#0055CC]' : 'bg-[#0070F3]/75'
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ConsultantReviewPanel({
  session,
  review,
  parsedDraft,
  isSavingReview,
  isReleasing,
  onSaveReview,
  onRelease,
}) {
  const sessionId = session?.session_id || null;
  const recommendationId = parsedDraft?.recommendationId || null;
  const isReleased = Boolean(session?.result_released_at);
  const aiStatus = session?.ai?.latest_status || 'none';

  const derivedDecision =
    review?.status && ['approved', 'edited', 'rejected'].includes(review.status)
      ? review.status
      : 'approved';

  const derivedFinalText =
    typeof review?.final_text === 'string' && review.final_text.trim().length > 0
      ? review.final_text
      : session?.ai?.draft
        ? buildFinalTextFromDraft(session.ai.draft)
        : '';

  // Override lokal hanya terisi saat pengguna menyunting form, sehingga polling AI
  // tidak pernah menimpa teks yang sedang diedit maupun mengosongkan form saat simpan gagal.
  const [editedDecision, setEditedDecision] = useState(null);
  const [editedFinalText, setEditedFinalText] = useState(null);
  const [confirmingRelease, setConfirmingRelease] = useState(false);

  const reviewDecision = editedDecision ?? derivedDecision;
  const finalText = editedFinalText ?? derivedFinalText;

  const trimmedFinalText = finalText.trim();
  const isFinalTextValid =
    reviewDecision === 'rejected' ||
    (trimmedFinalText.length >= 1 &&
      trimmedFinalText.length <= MAX_FINAL_TEXT_LENGTH);

  const canSubmitReview =
    Boolean(recommendationId) &&
    aiStatus === 'ready' &&
    !isReleased &&
    !isSavingReview &&
    isFinalTextValid;

  const canRelease =
    Boolean(sessionId) &&
    (session?.status === 'scored' || session?.status === 'reviewed') &&
    !isReleased &&
    !isReleasing;

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmitReview || !recommendationId) return;

    const payload =
      reviewDecision === 'rejected'
        ? { status: 'rejected' }
        : { status: reviewDecision, final_text: trimmedFinalText };

    const saved = await onSaveReview(recommendationId, payload);
    if (saved) {
      setEditedDecision(null);
      setEditedFinalText(null);
    }
  };

  const handleConfirmRelease = async () => {
    if (!canRelease || !sessionId) return;
    const released = await onRelease(sessionId);
    if (released) {
      setConfirmingRelease(false);
    }
  };

  return (
    <section
      aria-labelledby="drawer-review-heading"
      className="space-y-4 border-t border-slate-200/80 pt-6"
    >
      <div>
        <h3
          id="drawer-review-heading"
          className="text-base font-bold text-[#0A1931]"
        >
          3. Panel Keputusan &amp; Tinjauan Konsultan
        </h3>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Verifikasi atau sunting teks akhir sebelum hasil dirilis ke akun
          siswa.
        </p>
      </div>

      {/* Form Review */}
      <form
        onSubmit={handleReviewSubmit}
        className="space-y-4 rounded-2xl border border-slate-200/80 bg-[#FAFAFC]/80 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#0A1931]">
            Keputusan Tinjauan
          </p>
          {recommendationId && (
            <span className="font-mono text-[11px] text-[#64748B]">
              ID Rekomendasi: {recommendationId}
            </span>
          )}
        </div>

        {/* Radio / Pill Status Review */}
        <div
          role="radiogroup"
          aria-label="Pilih status tinjauan"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {REVIEW_DECISION_OPTIONS.map(
            ({ value, label, description, icon: Icon }) => {
              const selected = reviewDecision === value;
              const isDisabled =
                isReleased ||
                aiStatus !== 'ready' ||
                !recommendationId ||
                isSavingReview;
              return (
                <label
                  key={value}
                  className={cn(
                    'flex cursor-pointer flex-col rounded-xl border p-3 transition-all',
                    selected
                      ? value === 'rejected'
                        ? 'border-rose-400 bg-rose-50/80 ring-2 ring-rose-200/60'
                        : 'border-[#0055CC] bg-[#EBF3FF]/70 ring-2 ring-[#0055CC]/15'
                      : 'border-slate-200 bg-white hover:border-slate-300',
                    isDisabled && 'cursor-not-allowed opacity-60'
                  )}
                >
                  <input
                    type="radio"
                    name="review_status"
                    value={value}
                    checked={selected}
                    disabled={isDisabled}
                    onChange={() => setEditedDecision(value)}
                    className="sr-only"
                  />
                  <div className="flex items-center gap-2">
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        'size-4 shrink-0',
                        selected
                          ? value === 'rejected'
                            ? 'text-rose-600'
                            : 'text-[#0055CC]'
                          : 'text-[#64748B]'
                      )}
                    />
                    <span className="text-xs font-bold text-[#0A1931]">
                      {label}
                    </span>
                  </div>
                  <span className="mt-1 text-[11px] leading-snug text-[#64748B]">
                    {description}
                  </span>
                </label>
              );
            }
          )}
        </div>

        {/* Editor Teks Akhir (final_text) - disembunyikan jika rejected */}
        {reviewDecision !== 'rejected' ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="consultant-final-text"
                className="text-xs font-bold text-[#0A1931]"
              >
                Teks Akhir untuk Siswa{' '}
                <span className="font-mono font-normal text-[#64748B]">
                  (final_text)
                </span>
              </label>
              <span
                className={cn(
                  'text-[11px] font-semibold tabular-nums',
                  finalText.length > MAX_FINAL_TEXT_LENGTH ||
                    trimmedFinalText.length === 0
                    ? 'text-rose-600'
                    : 'text-[#64748B]'
                )}
              >
                {finalText.length} / {MAX_FINAL_TEXT_LENGTH} karakter
              </span>
            </div>
            <textarea
              id="consultant-final-text"
              value={finalText}
              disabled={
                isReleased ||
                aiStatus !== 'ready' ||
                !recommendationId ||
                isSavingReview
              }
              maxLength={MAX_FINAL_TEXT_LENGTH}
              onChange={(event) => setEditedFinalText(event.target.value)}
              placeholder="Tulis atau sunting narasi interpretasi dan rekomendasi jurusan akhir untuk siswa..."
              className="min-h-[160px] w-full resize-y rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#0A1931] placeholder:text-[#64748B] focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20 disabled:cursor-not-allowed disabled:bg-slate-100/80 disabled:text-[#64748B]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
              <span>
                Otomatis terisi dari draf AI. Wajib 1–4000 karakter saat
                menyetujui atau menyunting.
              </span>
              {session.ai?.draft && !isReleased && (
                <button
                  type="button"
                  onClick={() =>
                    setEditedFinalText(buildFinalTextFromDraft(session.ai.draft))
                  }
                  className="cursor-pointer font-semibold text-[#0055CC] hover:underline"
                >
                  Muat ulang dari draf AI
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 px-3.5 py-3 text-xs text-rose-800">
            Editor teks akhir dinonaktifkan untuk status{' '}
            <span className="font-mono font-bold">rejected</span> sesuai aturan
            API. Setelah menolak draf, gunakan tombol{' '}
            <span className="font-semibold">Generate Ulang AI</span> untuk
            membuat draf baru.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {review?.reviewed_at ? (
            <p className="text-[11px] text-[#64748B]">
              {review.reviewed_by ? (
                <>
                  Terakhir ditinjau oleh{' '}
                  <span className="font-semibold text-[#0A1931]">
                    {review.reviewed_by}
                  </span>{' '}
                  pada {formatDateTime(review.reviewed_at)}
                </>
              ) : (
                <>Terakhir ditinjau pada {formatDateTime(review.reviewed_at)}</>
              )}
            </p>
          ) : (
            <p className="text-[11px] text-[#64748B]">
              Belum ada catatan tinjauan tersimpan.
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmitReview}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A1931] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#142a4f] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            {isSavingReview ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <ShieldCheck aria-hidden="true" className="size-4" />
                <span>Simpan Tinjauan</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Kartu Aksi Rilis Hasil ke Siswa (POST /admin/sessions/:id/release) */}
      <div
        className={cn(
          'rounded-2xl border p-4 sm:p-5',
          isReleased
            ? 'border-emerald-200 bg-emerald-50/70'
            : 'border-[#0055CC]/25 bg-[#EBF3FF]/45'
        )}
      >
        {isReleased ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                <Lock aria-hidden="true" className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Hasil Telah Dirilis pada{' '}
                  {formatDateTime(session.result_released_at)}
                </p>
                <p className="mt-0.5 text-xs text-emerald-800/90">
                  Laporan sudah terkunci dan dapat diakses langsung oleh siswa.
                  Tinjauan maupun generate ulang AI tidak lagi diizinkan.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              Terkunci
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-[#0A1931]">
                  Rilis Hasil Asesmen ke Siswa
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                  Setelah dirilis, laporan hasil minat bakat menjadi final dan
                  langsung tampil di halaman siswa.
                </p>
              </div>

              {!confirmingRelease ? (
                <button
                  type="button"
                  disabled={!canRelease}
                  onClick={() => setConfirmingRelease(true)}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#003F99] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  <Send aria-hidden="true" className="size-4" />
                  <span>Rilis Hasil ke Siswa</span>
                </button>
              ) : (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={isReleasing}
                    onClick={() => setConfirmingRelease(false)}
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0A1931] transition-colors hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={isReleasing}
                    onClick={handleConfirmRelease}
                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99] disabled:opacity-60"
                  >
                    {isReleasing ? (
                      <>
                        <Loader2
                          aria-hidden="true"
                          className="size-3.5 animate-spin"
                        />
                        <span>Merilis...</span>
                      </>
                    ) : (
                      <span>Ya, Rilis Sekarang</span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {confirmingRelease && (
              <p className="rounded-xl border border-[#0055CC]/20 bg-white/85 px-3 py-2 text-xs text-[#0A1931]">
                Konfirmasi: Tindakan ini bersifat permanen. Pastikan teks
                tinjauan sudah sesuai sebelum merilis ke{' '}
                <span className="font-bold">
                  {session?.participant?.full_name || 'peserta ini'}
                </span>
                .
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function SessionDetailDrawer({
  open,
  loading,
  error = null,
  session,
  isRegenerating,
  isSavingReview,
  isReleasing,
  isAiPolling = false,
  aiPollingPausedReason = null,
  isRefreshingAiStatus = false,
  onClose,
  onRetry,
  onRefreshAiStatus,
  onRegenerate,
  onSaveReview,
  onRelease,
}) {
  const sessionId = session?.session_id || null;
  const aiDraft = session?.ai?.draft;
  const sessionScores = session?.scores;
  const parsedDraft = useMemo(() => parseAiDraft(aiDraft), [aiDraft]);
  const review = useMemo(() => extractSessionReview(session), [session]);
  const topCategories = useMemo(() => deriveTopCategories(session), [session]);

  const isReleased = Boolean(session?.result_released_at);
  const isInProgress = session?.status === 'in_progress';
  const aiStatus = session?.ai?.latest_status || 'none';
  const reviewStatus = review?.status || 'none';
  const reviewOutdated = Boolean(
    session?.review_outdated ?? session?.ai?.review_outdated
  );

  // Tutup dengan tombol Escape & kunci scroll body saat drawer terbuka
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const { talentScores, interestScores } = useMemo(() => {
    const list = Array.isArray(sessionScores) ? sessionScores : [];
    return {
      talentScores: list.filter((s) => s.domain === 'talent'),
      interestScores: list.filter((s) => s.domain === 'interest'),
    };
  }, [sessionScores]);

  if (!open) return null;

  const sessionStatusMeta =
    SESSION_STATUS_META[session?.status] || SESSION_STATUS_META.in_progress;
  const reviewStatusMeta =
    REVIEW_STATUS_META[reviewStatus] || REVIEW_STATUS_META.none;

  const canRegenerate =
    Boolean(sessionId) &&
    !isReleased &&
    !isInProgress &&
    aiStatus !== 'pending' &&
    !isRegenerating;

  // Key hanya berdasarkan sessionId agar form review tidak reset/hilang saat polling AI berjalan
  const reviewPanelKey = sessionId || 'empty';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-drawer-title"
      className="fixed inset-0 z-40 flex justify-end bg-[#0A1931]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-3xl flex-col overflow-y-auto border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Sticky Header Drawer */}
        <header className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-5 py-4 backdrop-blur-md sm:px-6">
          {session ? (
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="session-drawer-title"
                  className="text-lg font-extrabold tracking-tight text-[#0A1931] sm:text-xl"
                >
                  {session.participant?.full_name || 'Peserta Tanpa Nama'}
                </h2>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-bold text-[#0055CC]">
                  {session.participant?.participant_code || '-'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold',
                    sessionStatusMeta.className
                  )}
                >
                  {sessionStatusMeta.label}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold',
                    reviewStatusMeta.className
                  )}
                >
                  Review: {reviewStatusMeta.label}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold',
                    isReleased
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-100 text-[#64748B]'
                  )}
                >
                  {isReleased
                    ? `Dirilis ${formatDateTime(session.result_released_at)}`
                    : 'Belum Dirilis'}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar aria-hidden="true" className="size-3.5" />
                  Dibuat {formatShortDate(session.created_at)}
                </span>
                {topCategories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>Kategori Teratas:</span>
                    {topCategories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md bg-[#EBF3FF] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#0055CC]"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : error && !loading ? (
            <div className="min-w-0">
              <h2
                id="session-drawer-title"
                className="text-lg font-extrabold tracking-tight text-[#0A1931]"
              >
                Detail Sesi Asesmen
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Gagal memuat data sesi dari server.
              </p>
            </div>
          ) : (
            <div className="flex animate-pulse items-center gap-3">
              <div className="size-11 shrink-0 rounded-full bg-[#EBF3FF]/70" />
              <div className="space-y-2">
                <h2 id="session-drawer-title" className="sr-only">
                  Memuat detail sesi asesmen
                </h2>
                <div className="h-5 w-44 rounded-lg bg-slate-100" />
                <div className="h-3.5 w-32 rounded-lg bg-slate-100" />
              </div>
            </div>
          )}

          <button
            type="button"
            aria-label="Tutup panel detail sesi"
            onClick={onClose}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-slate-200 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        {/* Body */}
        {loading ? (
          <SessionDetailSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0A1931]">
              Gagal Memuat Detail Sesi
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#64748B] sm:text-sm">
              {error}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99] sm:text-sm"
                >
                  <RefreshCw aria-hidden="true" className="size-4" />
                  <span>Coba Lagi</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 sm:text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : !session ? (
          <SessionDetailSkeleton />
        ) : (
          <div className="flex-1 space-y-6 p-5 sm:p-6">
            {/* Notice saat sesi masih berjalan */}
            {isInProgress && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
                  <ClipboardList aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-amber-950">
                    Asesmen Masih Berlangsung
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
                    Peserta belum menyelesaikan seluruh tahapan Tes Bakat dan
                    Tes Minat RIASEC. Skor akhir, draf analisis AI, dan aksi
                    rilis akan aktif otomatis setelah sesi selesai dinilai.
                  </p>
                </div>
              </div>
            )}

            {/* BAGIAN 1: Rekap Skor Bakat & Minat (scores) */}
            <section aria-labelledby="drawer-scores-heading" className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3
                    id="drawer-scores-heading"
                    className="text-base font-bold text-[#0A1931]"
                  >
                    1. Rekap Skor Bakat &amp; Minat
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Pemetaan dimensi Tes Bakat dan Tes Minat RIASEC beserta
                    kategori dominan.
                  </p>
                </div>
              </div>

              {talentScores.length > 0 || interestScores.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ScoreDomainGroup
                    title="Tes Bakat"
                    subtitle="Domain: talent"
                    icon={Award}
                    scores={talentScores}
                  />
                  <ScoreDomainGroup
                    title="Tes Minat RIASEC"
                    subtitle="Domain: interest"
                    icon={Compass}
                    scores={interestScores}
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAFC] px-4 py-8 text-center text-xs text-[#64748B]">
                  Belum ada data skor yang tersimpan untuk sesi ini.
                </div>
              )}
            </section>

            {/* BAGIAN 2: Draf Analisis AI (ai.draft.output) */}
            <section
              aria-labelledby="drawer-ai-heading"
              className="space-y-4 border-t border-slate-200/80 pt-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3
                    id="drawer-ai-heading"
                    className="text-base font-bold text-[#0A1931]"
                  >
                    2. Draf Analisis AI
                  </h3>
                  {parsedDraft ? (
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#64748B]">
                      {parsedDraft.modelName && (
                        <span className="inline-flex items-center gap-1 font-mono text-[#0A1931]">
                          <Cpu aria-hidden="true" className="size-3.5 text-[#0055CC]" />
                          {parsedDraft.modelName}
                        </span>
                      )}
                      {parsedDraft.promptVersion && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                          prompt {parsedDraft.promptVersion}
                        </span>
                      )}
                      {parsedDraft.createdAt && (
                        <span>
                          Dibuat {formatDateTime(parsedDraft.createdAt)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Draf interpretasi dan rekomendasi jurusan otomatis.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!canRegenerate}
                  onClick={() => {
                    if (sessionId) onRegenerate(sessionId);
                  }}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0A1931] transition-colors hover:border-[#0055CC] hover:bg-[#EBF3FF]/40 hover:text-[#0055CC] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={cn('size-3.5', isRegenerating && 'animate-spin')}
                  />
                  <span>
                    {isRegenerating ? 'Memproses AI...' : 'Generate Ulang AI'}
                  </span>
                </button>
              </div>

              {/* Peringatan review_outdated */}
              {reviewOutdated && !isReleased && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-900">
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-amber-600"
                  />
                  <div>
                    <p className="font-bold">Draf AI telah diperbarui</p>
                    <p className="mt-0.5 text-amber-800/90">
                      Tinjauan sebelumnya dibuat pada versi draf lama. Mohon
                      periksa draf baru di bawah dan simpan ulang keputusan
                      tinjauan.
                    </p>
                  </div>
                </div>
              )}

              {/* State: Pending */}
              {aiStatus === 'pending' && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3">
                    <Loader2
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0 animate-spin text-amber-600"
                    />
                    <div>
                      <p className="text-sm font-bold text-amber-950">
                        AI Sedang Menyusun Draf Analisis
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
                        {aiPollingPausedReason ||
                          (isAiPolling
                            ? 'Proses inferensi sedang berjalan di backend. Status diperiksa otomatis setiap 3 detik.'
                            : 'Proses inferensi sedang berjalan di backend. Tombol generate ulang dinonaktifkan sementara hingga proses selesai.')}
                      </p>
                    </div>
                  </div>
                  {onRefreshAiStatus && (
                    <button
                      type="button"
                      disabled={isRefreshingAiStatus}
                      onClick={onRefreshAiStatus}
                      className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100/60 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RefreshCw
                        aria-hidden="true"
                        className={cn(
                          'size-3.5',
                          isRefreshingAiStatus && 'animate-spin'
                        )}
                      />
                      <span>
                        {isRefreshingAiStatus ? 'Memeriksa...' : 'Periksa Status'}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* State: Failed */}
              {aiStatus === 'failed' && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <XCircle
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0 text-rose-600"
                    />
                    <div>
                      <p className="text-sm font-bold text-rose-950">
                        Gagal Membuat Draf Analisis AI
                      </p>
                      <p className="mt-0.5 text-xs text-rose-800">
                        Kode error:{' '}
                        <code className="rounded bg-rose-100 px-1.5 py-0.5 font-mono font-bold">
                          {session.ai?.error_code || 'AI_GENERATION_FAILED'}
                        </code>
                      </p>
                      {session.ai?.error_code &&
                        SANEDU_ERROR_MESSAGES[session.ai.error_code] && (
                          <p className="mt-1 text-xs leading-relaxed text-rose-800/90">
                            {SANEDU_ERROR_MESSAGES[session.ai.error_code]}
                          </p>
                        )}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canRegenerate}
                    onClick={() => {
                      if (sessionId) onRegenerate(sessionId);
                    }}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw
                      aria-hidden="true"
                      className={cn('size-3.5', isRegenerating && 'animate-spin')}
                    />
                    Coba Generate Ulang
                  </button>
                </div>
              )}

              {/* State: Ready */}
              {aiStatus === 'ready' && (
                parsedDraft && !parsedDraft.isMalformedOutput ? (
                  <div className="space-y-4">
                    {/* Interpretation */}
                    {(parsedDraft.summary ||
                      parsedDraft.dominantDimensions.length > 0 ||
                      parsedDraft.dimensionNotes.length > 0) && (
                      <div className="space-y-3 rounded-2xl border border-[#0055CC]/15 bg-[#EBF3FF]/45 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#0055CC] uppercase">
                            <Sparkles aria-hidden="true" className="size-3.5" />
                            Interpretasi Profil
                          </p>
                          {parsedDraft.dominantDimensions.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-[11px] font-medium text-[#64748B]">
                                Dominan:
                              </span>
                              {parsedDraft.dominantDimensions.map((dim, idx) => (
                                <span
                                  key={`${dim}-${idx}`}
                                  className="rounded-md bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0055CC]"
                                >
                                  {dim}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {parsedDraft.summary && (
                          <p className="text-sm leading-relaxed text-[#0A1931]">
                            {parsedDraft.summary}
                          </p>
                        )}

                        {parsedDraft.dimensionNotes.length > 0 && (
                          <div className="space-y-1.5 border-t border-[#0055CC]/10 pt-3">
                            <p className="text-[11px] font-bold tracking-wide text-[#64748B] uppercase">
                              Catatan Dimensi
                            </p>
                            <ul className="space-y-1.5">
                              {parsedDraft.dimensionNotes.map((item, idx) => (
                                <li
                                  key={`${item.dimension_code || 'dim'}-${idx}`}
                                  className="flex items-start gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs leading-relaxed text-[#0A1931]"
                                >
                                  {item.dimension_code && (
                                    <span className="mt-0.5 shrink-0 rounded bg-[#EBF3FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0055CC]">
                                      {item.dimension_code}
                                    </span>
                                  )}
                                  <span>{item.note}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Recommendations List (Top 3 tanpa PTN/PTS dan tanpa persentase kecocokan palsu) */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-bold tracking-wide text-[#64748B] uppercase">
                        Rekomendasi Jurusan
                      </p>

                      {parsedDraft.hasMalformedRecommendations && (
                        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                          <AlertTriangle
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0 text-amber-600"
                          />
                          <span>
                            Sebagian atau seluruh data rekomendasi AI tidak
                            mengikuti format objek terstruktur dari kontrak
                            backend sehingga tidak ditampilkan.
                          </span>
                        </div>
                      )}

                      {parsedDraft.recommendations.length > 0 ? (
                        <ol className="space-y-2.5">
                          {parsedDraft.recommendations.map((rec, idx) => (
                            <li
                              key={`${rec.rank}-${rec.major}-${idx}`}
                              className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4"
                            >
                              <span
                                className={cn(
                                  'grid size-8 shrink-0 place-items-center rounded-xl text-xs font-extrabold',
                                  rec.rank === 1
                                    ? 'bg-[#0055CC] text-white'
                                    : 'bg-[#EBF3FF] text-[#0055CC]'
                                )}
                              >
                                #{rec.rank}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-sm font-bold text-[#0A1931]">
                                    {rec.major}
                                  </h4>
                                  {rec.field && (
                                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#64748B]">
                                      {rec.field}
                                    </span>
                                  )}
                                </div>
                                {rec.reason && (
                                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                                    {rec.reason}
                                  </p>
                                )}
                                {rec.related_dimensions.length > 0 && (
                                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                    <span className="text-[11px] font-medium text-[#64748B]">
                                      Dimensi terkait:
                                    </span>
                                    {rec.related_dimensions.map((dim, dimIdx) => (
                                      <span
                                        key={`${dim}-${dimIdx}`}
                                        className="rounded-md bg-[#EBF3FF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0055CC]"
                                      >
                                        {dim}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </li>
                          ))}
                        </ol>
                      ) : !parsedDraft.hasMalformedRecommendations ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAFC] px-4 py-5 text-center text-xs text-[#64748B]">
                          Belum ada daftar rekomendasi jurusan pada draf AI ini.
                        </div>
                      ) : null}
                    </div>

                    {/* Disclaimer */}
                    {parsedDraft.disclaimer && (
                      <div className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-[#FAFAFC] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#64748B]">
                        <Info
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-[#0055CC]"
                        />
                        <span>{parsedDraft.disclaimer}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900">
                    <AlertTriangle
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-amber-600"
                    />
                    <div>
                      <p className="font-bold">
                        Format Draf AI Tidak Lengkap atau Tidak Valid
                      </p>
                      <p className="mt-0.5 text-amber-800/90">
                        Status AI ditandai siap, namun isi draf dari server
                        kosong atau tidak sesuai struktur kontrak. Silakan
                        gunakan Generate Ulang AI atau susun teks tinjauan
                        secara manual.
                      </p>
                    </div>
                  </div>
                )
              )}

              {aiStatus === 'none' && !isInProgress && (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-[#FAFAFC] px-4 py-6 text-center text-xs text-[#64748B]">
                  Draf analisis AI belum tersedia. Klik{' '}
                  <span className="font-semibold text-[#0A1931]">
                    Generate Ulang AI
                  </span>{' '}
                  untuk memulai pembuatan draf.
                </div>
              )}
            </section>

            {/* BAGIAN 3: Panel Keputusan & Review Konsultan (Human-in-the-Loop) */}
            <ConsultantReviewPanel
              key={reviewPanelKey}
              session={session}
              review={review}
              parsedDraft={parsedDraft}
              isSavingReview={isSavingReview}
              isReleasing={isReleasing}
              onSaveReview={onSaveReview}
              onRelease={onRelease}
            />
          </div>
        )}
      </div>
    </div>
  );
}

import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Share2,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ReportHeader({
  reportMeta,
  studentProfile,
  hollandSummary,
  dashboardHref = '/siswa/dashboard',
  isCopied = false,
  onShareClick,
}) {
  return (
    <section
      aria-labelledby="report-main-title"
      className="relative mb-6 overflow-hidden rounded-3xl border border-blue-200/80 bg-white p-6 shadow-md shadow-blue-900/5 sm:p-8"
    >
      {/* Aksen garis atas biru #0055CC */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-[#0055CC]"
      />

      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* Kiri: Badge Rilis, Judul Besar & Identitas Peserta */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#059669]">
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Hasil Resmi Dirilis Konsultan</span>
            </span>

            {reportMeta?.releasedAt && reportMeta.releasedAt !== '-' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Dirilis {reportMeta.releasedAt}</span>
              </span>
            )}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-3">
            <h1
              id="report-main-title"
              className="text-2xl font-extrabold tracking-tight text-[#0A1931] sm:text-3xl"
            >
              {hollandSummary?.title || 'Laporan Pemetaan Bakat & Minat'}
            </h1>
            {hollandSummary?.code && (
              <span
                aria-label={`Kode dominan ${hollandSummary.code}`}
                className="inline-flex items-center rounded-xl border border-[#0055CC]/15 bg-[#EBF3FF] px-3 py-1 font-mono text-base font-bold text-[#0055CC] sm:text-lg"
              >
                {hollandSummary.code}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A1931]">
              <User
                className="size-4 shrink-0 text-[#0055CC]"
                aria-hidden="true"
              />
              <span>{studentProfile?.name}</span>
            </span>

            {reportMeta?.id && reportMeta.id !== '-' && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  •
                </span>
                <span
                  aria-label={`Kode peserta ${reportMeta.id}`}
                  className="inline-flex items-center rounded-lg border border-slate-200/90 bg-[#FAFAFC] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#0A1931]"
                >
                  {reportMeta.id}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Kanan: Tombol Bagikan & Kembali ke Beranda (tanpa tombol Ulangi Tes) */}
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {onShareClick && (
            <button
              type="button"
              onClick={onShareClick}
              aria-live="polite"
              className={cn(
                'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                isCopied
                  ? 'border-emerald-200 bg-[#ECFDF5] text-[#059669]'
                  : 'border-slate-200 bg-white text-[#0A1931] hover:border-[#0055CC]/40 hover:bg-[#EBF3FF]/60 hover:text-[#0055CC]'
              )}
            >
              {isCopied ? (
                <>
                  <Check className="size-4 shrink-0" aria-hidden="true" />
                  <span>Tautan Disalin</span>
                </>
              ) : (
                <>
                  <Share2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>Bagikan</span>
                </>
              )}
            </button>
          )}

          <Link
            href={dashboardHref}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#0055CC] px-5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

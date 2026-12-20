import Image from 'next/image';
import { Check, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function InterestAssessmentHeader({
  answeredCount,
  totalQuestions,
  saveStatus = 'saved',
  onExitClick,
}) {
  const stageRatio =
    totalQuestions > 0 ? Math.min(answeredCount / totalQuestions, 1) : 0;
  // Tahap 2 merepresentasikan 50% - 100% dari total 2 tahapan asesmen
  const overallProgressPercentage = 50 + Math.round(stageRatio * 50);

  const saveLabel = saveStatus === 'failed' ? 'Belum tersimpan' : saveStatus === 'saving' ? 'Menyimpan…' : 'Tersimpan otomatis';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-4xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4">
        {/* Kiri: Logo + Sanedu */}
        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onExitClick}
            className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0055CC] sm:gap-2"
          >
            <Image
              src="/images/saneedu.png"
              alt="Logo Sanedu"
              width={32}
              height={32}
              loading="eager"
              className="size-7 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 sm:size-8"
            />
            <span className="text-[15px] font-bold tracking-tight text-[#0A1931] sm:text-lg">
              Sanedu
            </span>
          </button>
        </div>

        {/* Tengah: Progress Bar Keseluruhan (50-100% untuk Tahap 2 dari 2 Tahap) */}
        <div className="min-w-0 flex-1 sm:max-w-[240px]">
          <div className="mb-1 flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
            <span className="font-semibold text-[#0055CC] tabular-nums">
              {answeredCount} / {totalQuestions} Terjawab
            </span>
            <span className="font-bold text-[#64748B] tabular-nums">
              {overallProgressPercentage}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Progres keseluruhan asesmen (Tahap 2 dari 2)"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={overallProgressPercentage}
            className="h-2 w-full overflow-hidden rounded-full bg-[#EBF3FF]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0055CC] to-[#0070F3] transition-all duration-300"
              style={{ width: `${overallProgressPercentage}%` }}
            />
          </div>
        </div>

        {/* Kanan: Indikator Auto-Save + Tombol Keluar */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="status"
            aria-live="polite"
            title={saveLabel}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2 text-xs font-medium text-emerald-700 transition-opacity md:px-2.5',
              saveStatus === 'saving' && 'opacity-75',
              saveStatus === 'failed' && 'border-rose-200 bg-rose-50 text-rose-700'
            )}
          >
            <CheckCircle2
              aria-hidden="true"
              className="size-4 shrink-0"
            />
            <span className="hidden whitespace-nowrap md:inline">
              {saveLabel}
            </span>
            <span className="sr-only md:hidden">{saveLabel}</span>
          </div>

          <button
            type="button"
            onClick={onExitClick}
            aria-label="Keluar dari tes ke dashboard"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 text-xs font-semibold text-[#64748B] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:px-3"
          >
            <X className="size-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Stepper 2 Tahap: 1. Tes Bakat -> 2. Tes Minat */}
      <div className="border-t border-slate-100 bg-[#FAFAFC]/80">
        <nav
          aria-label="Tahapan asesmen"
          className="mx-auto flex max-w-4xl items-center justify-center gap-2 px-4 py-2 text-xs sm:gap-3"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-1 font-semibold text-emerald-700">
            <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
            </span>
            <span>1. Tes Bakat</span>
          </span>

          <ChevronRight
            className="size-3.5 shrink-0 text-slate-300"
            aria-hidden="true"
          />

          <span
            aria-current="step"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0055CC]/20 bg-[#EBF3FF] px-3 py-1 font-semibold text-[#0055CC]"
          >
            <span className="flex size-4 items-center justify-center rounded-full bg-[#0055CC] text-[10px] font-bold text-white">
              2
            </span>
            <span>2. Tes Minat</span>
          </span>
        </nav>
      </div>
    </header>
  );
}

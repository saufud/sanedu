import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  QUESTIONS_PER_GROUP,
  TOTAL_TALENT_GROUPS,
  TOTAL_TALENT_QUESTIONS,
} from '@/data/talentQuestions';
import { cn } from '@/lib/utils';

export default function GroupTransitionCard({
  completedGroup,
  answeredCount,
  groupAnsweredCounts,
  onContinue,
  onBackToGroup,
  onJumpToFirstUnansweredInGroup,
}) {
  const nextGroup = completedGroup + 1;
  const completedGroupAnswered = groupAnsweredCounts[completedGroup] || 0;
  const missingInCompletedGroup = QUESTIONS_PER_GROUP - completedGroupAnswered;

  return (
    <section
      aria-labelledby="group-transition-title"
      className="mx-auto my-auto w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm sm:p-8"
    >
      {/* Ikon Perayaan */}
      <div className="relative mx-auto flex size-16 items-center justify-center rounded-full bg-[#EBF3FF] text-[#0055CC]">
        <CheckCircle2 className="size-8 stroke-[2.2]" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#0070F3] text-white shadow-xs"
        >
          <Sparkles className="size-3" />
        </span>
      </div>

      {/* Badge Progres */}
      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
          Tahap 1 • {answeredCount} dari {TOTAL_TALENT_QUESTIONS} terjawab
        </span>
      </div>

      {/* Judul & Subteks */}
      <h1
        id="group-transition-title"
        className="mt-4 text-2xl font-bold tracking-tight text-[#0A1931]"
      >
        Kelompok {completedGroup} Selesai!
      </h1>

      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
        Keren! Progresmu sudah tersimpan otomatis. Tarik napas sebentar, lalu
        lanjut ke Kelompok Pernyataan berikutnya.
      </p>

      {/* Ringkasan 3 Kelompok */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {Array.from({ length: TOTAL_TALENT_GROUPS }, (_, idx) => {
          const groupNum = idx + 1;
          const count = groupAnsweredCounts[groupNum] || 0;
          const isDone = groupNum <= completedGroup;
          const isNext = groupNum === nextGroup;

          return (
            <div
              key={groupNum}
              className={cn(
                'rounded-xl border px-2.5 py-2.5 text-center transition-colors',
                isDone
                  ? 'border-emerald-200/80 bg-emerald-50/60'
                  : isNext
                    ? 'border-[#0055CC]/30 bg-[#EBF3FF]/60'
                    : 'border-slate-200/80 bg-[#FAFAFC]'
              )}
            >
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[#0A1931]">
                {isDone && count === QUESTIONS_PER_GROUP && (
                  <Check
                    className="size-3 text-emerald-600"
                    aria-hidden="true"
                  />
                )}
                <span>Kelompok {groupNum}</span>
              </div>
              <p
                className={cn(
                  'mt-0.5 text-[11px] font-medium tabular-nums',
                  isDone
                    ? 'text-emerald-700'
                    : isNext
                      ? 'text-[#0055CC]'
                      : 'text-[#64748B]'
                )}
              >
                {isDone
                  ? `${count}/${QUESTIONS_PER_GROUP} terisi`
                  : isNext
                    ? 'Berikutnya'
                    : 'Menunggu'}
              </p>
            </div>
          );
        })}
      </div>

      {/* Info lembut jika ada soal yang terlewat di kelompok ini */}
      {missingInCompletedGroup > 0 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-left text-xs text-amber-900 sm:flex-row">
          <div className="flex items-center gap-2">
            <AlertCircle
              className="size-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <span>
              Masih ada <strong>{missingInCompletedGroup} pernyataan</strong>{' '}
              yang belum terjawab di Kelompok {completedGroup}.
            </span>
          </div>
          <button
            type="button"
            onClick={onJumpToFirstUnansweredInGroup}
            className="shrink-0 cursor-pointer font-semibold text-[#0055CC] underline-offset-2 hover:underline"
          >
            Lengkapi sekarang
          </button>
        </div>
      )}

      {/* CTA Buttons */}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-center">
        <button
          type="button"
          onClick={onContinue}
          className="group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0055CC] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          <span>Lanjut ke Kelompok {nextGroup}</span>
          <ArrowRight
            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={onBackToGroup}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0A1931] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Kembali ke Kelompok {completedGroup}</span>
        </button>
      </div>
    </section>
  );
}

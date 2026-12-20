import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { INTEREST_PARTS } from '@/data/interestQuestions';
import { cn } from '@/lib/utils';

export default function InterestPartTransitionCard({
  completedPart,
  answeredCount,
  totalQuestions,
  partStats,
  onContinue,
  onBackToPart,
  onJumpToFirstUnansweredInPart,
}) {
  const isPartOne = completedPart === 1;
  const completedMeta = INTEREST_PARTS.find((p) => p.part === completedPart);
  const nextMeta = INTEREST_PARTS.find((p) => p.part === completedPart + 1);
  const completedStat = partStats[completedPart] || { answered: 0, total: 0 };
  const missingCount = completedStat.total - completedStat.answered;

  return (
    <section
      aria-labelledby="interest-part-transition-title"
      className="mx-auto my-auto w-full max-w-xl rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-lg sm:p-8"
    >
      {/* Ikon Perayaan */}
      <div className="relative mx-auto flex size-16 items-center justify-center rounded-full bg-[#EBF3FF] text-[#0055CC]">
        {isPartOne ? (
          <CheckCircle2 className="size-8 stroke-[2.2]" aria-hidden="true" />
        ) : (
          <Rocket className="size-8 stroke-[2.2]" aria-hidden="true" />
        )}
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#0070F3] text-white shadow-xs"
        >
          <Sparkles className="size-3" />
        </span>
      </div>

      {/* Badge Progres */}
      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC] tabular-nums">
          Tahap 2 • {answeredCount} / {totalQuestions} Terjawab
        </span>
      </div>

      {/* Judul & Subteks */}
      <h1
        id="interest-part-transition-title"
        className="mt-4 text-2xl font-bold tracking-tight text-[#0A1931]"
      >
        {isPartOne
          ? 'Bagian I (Aktivitas) Selesai!'
          : 'Bagian II (Kemampuan) Selesai!'}
      </h1>

      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
        {isPartOne ? (
          <>
            Mantap! Sekarang kita lanjut ke{' '}
            <strong className="font-semibold text-[#0A1931]">
              Bagian II: Kemampuan
            </strong>
            . Pilih Suka jika kamu merasa mampu atau tertarik melakukannya.
          </>
        ) : (
          <>
            Tinggal satu bagian lagi! Di{' '}
            <strong className="font-semibold text-[#0A1931]">
              Bagian III: Profesi
            </strong>
            , pilih jenis pekerjaan atau karier yang menarik minatmu.
          </>
        )}
      </p>

      {/* Ringkasan 3 Bagian */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {INTEREST_PARTS.map((part) => {
          const stat = partStats[part.part] || { answered: 0, total: 0 };
          const isDone = part.part <= completedPart;
          const isNext = part.part === completedPart + 1;

          return (
            <div
              key={part.part}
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
                {isDone && stat.answered === stat.total && stat.total > 0 && (
                  <Check
                    className="size-3 text-emerald-600"
                    aria-hidden="true"
                  />
                )}
                <span>Bagian {part.roman}</span>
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
                  ? `${stat.answered}/${stat.total} terisi`
                  : isNext
                    ? part.partTitle
                    : 'Menunggu'}
              </p>
            </div>
          );
        })}
      </div>

      {/* Info jika ada soal terlewat pada bagian ini */}
      {missingCount > 0 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-left text-xs text-amber-900 sm:flex-row">
          <div className="flex items-center gap-2">
            <AlertCircle
              className="size-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <span>
              Ada <strong>{missingCount} pernyataan</strong> di Bagian{' '}
              {completedMeta?.roman} yang belum terjawab.
            </span>
          </div>
          <button
            type="button"
            onClick={onJumpToFirstUnansweredInPart}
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
          <span>Lanjut ke Bagian {nextMeta?.roman}</span>
          <ArrowRight
            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={onBackToPart}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0A1931] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Kembali ke Bagian {completedMeta?.roman}</span>
        </button>
      </div>
    </section>
  );
}

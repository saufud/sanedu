import { Check } from 'lucide-react';
import {
  TALENT_SCALE_OPTIONS,
  getScaleOptionLabel,
} from '@/data/talentQuestions';
import { cn } from '@/lib/utils';

export default function QuestionCard({ question, selectedValue, onSelect }) {
  const isAnswered = typeof selectedValue === 'number';
  const titleId = `question-title-${question.number}`;

  return (
    <article
      id={`question-${question.number}`}
      className={cn(
        'scroll-mt-24 rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 md:p-6',
        isAnswered
          ? 'border-[#0055CC]/30 ring-1 ring-[#0055CC]/10'
          : 'border-slate-200/80'
      )}
    >
      {/* Header Soal: Kotak Nomor + Status Badge + Teks Pernyataan */}
      <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-2.5 sm:grid-cols-[auto_1fr_auto] sm:gap-x-3.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EBF3FF] text-sm font-bold text-[#0055CC] tabular-nums"
        >
          {question.number}
        </span>

        <span
          className={cn(
            'inline-flex items-center gap-1 self-center justify-self-end rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap sm:order-3 sm:self-start',
            isAnswered
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-slate-100 font-medium text-slate-500'
          )}
        >
          {isAnswered ? (
            <>
              <Check className="size-3 stroke-[2.75]" aria-hidden="true" />
              <span>Terjawab</span>
            </>
          ) : (
            <span>Belum terjawab</span>
          )}
        </span>

        <h2
          id={titleId}
          className="col-span-2 text-base leading-relaxed font-medium text-[#0A1931] sm:order-2 sm:col-span-1 sm:pt-0.5 md:text-lg"
        >
          <span className="sr-only">Pernyataan {question.number}: </span>
          {question.text}
        </h2>
      </div>

      {/* Area Pilihan Skala 1-5 */}
      <div className="mt-4 rounded-xl border border-slate-100 bg-[#FAFAFC] p-3 md:p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>Sangat Tidak Setuju</span>
          <span className="text-right">Sangat Setuju</span>
        </div>

        <div
          role="radiogroup"
          aria-labelledby={titleId}
          className="mt-2 grid grid-cols-5 gap-2 md:gap-3"
        >
          {TALENT_SCALE_OPTIONS.map((option) => {
            const isSelected = selectedValue === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`Skala ${option.value}: ${option.label}`}
                onClick={() => onSelect(question.number, option.value)}
                className={cn(
                  'flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border py-3 text-base font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                  isSelected
                    ? 'scale-[1.02] border-[#0055CC] bg-[#0055CC] text-white shadow-md shadow-blue-600/25'
                    : 'border-slate-200 bg-white text-[#0A1931] hover:border-[#0055CC] hover:bg-[#EBF3FF]/50 active:scale-[0.98]'
                )}
              >
                {option.value}
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-center text-[11px] font-medium">
          {isAnswered ? (
            <span className="text-[#0055CC]">
              Pilihanmu: {selectedValue} — {getScaleOptionLabel(selectedValue)}
            </span>
          ) : (
            <span className="text-slate-400">
              Ketuk angka 1–5 sesuai dirimu
            </span>
          )}
        </p>
      </div>
    </article>
  );
}

import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { INTEREST_CHOICE_OPTIONS } from '@/data/interestQuestions';
import { cn } from '@/lib/utils';

export default function InterestQuestionList({ questions, answers, onSelect }) {
  return (
    <section
      aria-label="Daftar pernyataan tes minat"
      className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
    >
      {questions.map((question) => {
        const selectedChoice = answers[question.id];
        const isLikeSelected = selectedChoice === INTEREST_CHOICE_OPTIONS.LIKE;
        const isDislikeSelected =
          selectedChoice === INTEREST_CHOICE_OPTIONS.DISLIKE;
        const isAnswered = isLikeSelected || isDislikeSelected;

        return (
          <div
            key={question.id}
            id={`interest-question-${question.id}`}
            className={cn(
              'flex scroll-mt-24 flex-col justify-between gap-3 p-4 transition-colors sm:flex-row sm:items-center md:p-5',
              isAnswered && 'bg-[#EBF3FF]/25'
            )}
          >
            {/* Sisi Kiri: Kotak Nomor & Teks Pernyataan */}
            <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EBF3FF] text-xs font-bold text-[#0055CC] tabular-nums"
              >
                {question.number}
              </span>

              <p className="pt-1 text-sm leading-snug font-medium text-[#0A1931] sm:pt-0 md:text-base">
                <span className="sr-only">
                  Pernyataan nomor {question.number}:{' '}
                </span>
                {question.statement}
              </p>
            </div>

            {/* Sisi Kanan: 2 Tombol Pill Sejajar (Suka & Tidak Suka) */}
            <div
              role="group"
              aria-label={`Pilihan untuk pernyataan nomor ${question.number}`}
              className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:items-center"
            >
              <button
                type="button"
                aria-pressed={isLikeSelected}
                onClick={() =>
                  onSelect(question.id, INTEREST_CHOICE_OPTIONS.LIKE)
                }
                className={cn(
                  'flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:min-h-0',
                  isLikeSelected
                    ? 'border-[#0055CC] bg-[#0055CC] text-white shadow-sm shadow-blue-600/20 hover:border-[#003F99] hover:bg-[#003F99]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-[#0055CC] hover:bg-[#EBF3FF]/50 hover:text-[#0055CC]'
                )}
              >
                <ThumbsUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Suka</span>
              </button>

              <button
                type="button"
                aria-pressed={isDislikeSelected}
                onClick={() =>
                  onSelect(question.id, INTEREST_CHOICE_OPTIONS.DISLIKE)
                }
                className={cn(
                  'flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931] sm:min-h-0',
                  isDislikeSelected
                    ? 'border-[#0A1931] bg-[#0A1931] text-white shadow-sm hover:bg-[#0A1931]/95'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50'
                )}
              >
                <ThumbsDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tidak Suka</span>
              </button>
            </div>
          </div>
        );
      })}
    </section>
  );
}

import { X } from 'lucide-react';
import {
  QUESTIONS_PER_GROUP,
  TALENT_GROUPS,
  TOTAL_TALENT_QUESTIONS,
  getPageIndexForQuestionNumber,
} from '@/data/talentQuestions';
import { cn } from '@/lib/utils';

export default function QuestionNavigatorModal({
  isOpen,
  questions,
  answers,
  currentPage,
  onClose,
  onSelectQuestion,
}) {
  if (!isOpen) return null;

  const answeredCount = Object.keys(answers).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="navigator-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A1931]/45 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="navigator-modal-title"
              className="text-lg font-bold text-[#0A1931]"
            >
              Daftar Nomor Soal
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {answeredCount} dari {TOTAL_TALENT_QUESTIONS} pernyataan terjawab.
              Klik nomor untuk langsung melompat.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar nomor"
            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Legenda Status */}
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 bg-[#FAFAFC] px-3 py-2 text-[11px] font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded bg-[#0055CC]" />
            Terjawab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-3 rounded border border-slate-300 bg-slate-100"
            />
            Belum terjawab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-3 rounded border border-[#0070F3] bg-white ring-2 ring-[#0070F3]/35"
            />
            Halaman aktif
          </span>
        </div>

        {/* Grid Nomor per Kelompok */}
        <div className="mt-5 space-y-5">
          {TALENT_GROUPS.map((group) => {
            const groupQuestions = questions.filter(
              (q) => q.group === group.groupNumber
            );
            const groupAnswered = groupQuestions.filter(
              (q) => typeof answers[q.number] === 'number'
            ).length;

            return (
              <div key={group.groupNumber}>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-[#0A1931]">
                    {group.title}{' '}
                    <span className="font-normal text-[#64748B]">
                      ({group.questionRangeLabel})
                    </span>
                  </h3>
                  <span className="rounded-full bg-[#EBF3FF] px-2 py-0.5 text-[11px] font-semibold text-[#0055CC] tabular-nums">
                    {groupAnswered}/{QUESTIONS_PER_GROUP}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2 sm:grid-cols-9">
                  {groupQuestions.map((question) => {
                    const isAnswered =
                      typeof answers[question.number] === 'number';
                    const isOnCurrentPage =
                      getPageIndexForQuestionNumber(question.number) ===
                      currentPage;

                    return (
                      <button
                        key={question.id}
                        type="button"
                        onClick={() => onSelectQuestion(question.number)}
                        aria-label={`Pernyataan ${question.number}, ${isAnswered ? 'sudah terjawab' : 'belum terjawab'}${isOnCurrentPage ? ', sedang dibuka' : ''}`}
                        className={cn(
                          'flex h-10 cursor-pointer items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                          isAnswered
                            ? 'border-[#0055CC] bg-[#0055CC] text-white shadow-2xs hover:bg-[#003F99]'
                            : 'border-slate-200 bg-slate-100 text-[#64748B] hover:border-[#0055CC]/50 hover:bg-[#EBF3FF]/70 hover:text-[#0055CC]',
                          isOnCurrentPage &&
                            'ring-2 ring-[#0070F3] ring-offset-2'
                        )}
                      >
                        {question.number}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

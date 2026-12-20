'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import {
  INTEREST_CHOICE_OPTIONS,
  INTEREST_PARTS,
} from '@/data/interestQuestions';
import { cn } from '@/lib/utils';

function InterestNavigatorContent({
  initialPart,
  pages,
  questions,
  answers,
  currentPage,
  partStats,
  onClose,
  onSelectQuestion,
}) {
  const [activeTabPart, setActiveTabPart] = useState(initialPart);
  const answeredCount = Object.keys(answers).length;

  const activePartMeta =
    INTEREST_PARTS.find((part) => part.part === activeTabPart) ||
    INTEREST_PARTS[0];

  const questionPageMap = {};
  for (const page of pages) {
    for (const q of page.questions) {
      questionPageMap[q.id] = page.pageIndex;
    }
  }

  const questionsInPart = questions.filter((q) => q.part === activeTabPart);

  return (
    <div
      className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Header Modal */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="interest-navigator-title"
            className="text-lg font-bold text-[#0A1931]"
          >
            Daftar Nomor Soal
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            {answeredCount} dari {questions.length} pernyataan terjawab. Klik
            nomor untuk melompat ke halaman soal tersebut.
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

      {/* Tab Pilihan Bagian I, II, III */}
      <div
        role="tablist"
        aria-label="Pilih bagian tes minat"
        className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100/90 p-1"
      >
        {INTEREST_PARTS.map((part) => {
          const isActive = activeTabPart === part.part;
          const stat = partStats[part.part] || { answered: 0, total: 0 };

          return (
            <button
              key={part.part}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTabPart(part.part)}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-lg px-2 py-2 text-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0055CC]',
                isActive
                  ? 'bg-white font-bold text-[#0055CC] shadow-xs'
                  : 'font-medium text-[#64748B] hover:text-[#0A1931]'
              )}
            >
              <span>Bagian {part.roman}</span>
              <span className="mt-0.5 text-[10px] font-semibold tabular-nums opacity-80">
                {stat.answered}/{stat.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legenda Status */}
      <div className="mt-3.5 flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 bg-[#FAFAFC] px-3 py-2 text-[11px] font-medium text-[#64748B]">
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

      {/* Info Bagian Aktif & Grid Nomor */}
      <div className="mt-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[#0A1931]">
            {activePartMeta.badgeLabel}
          </h3>
          <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
            {questionsInPart.length} pernyataan
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {questionsInPart.map((question) => {
            const choice = answers[question.id];
            const isAnswered =
              choice === INTEREST_CHOICE_OPTIONS.LIKE ||
              choice === INTEREST_CHOICE_OPTIONS.DISLIKE;
            const targetPageIndex = questionPageMap[question.id] ?? 0;
            const isOnCurrentPage = targetPageIndex === currentPage;
            const choiceLabel =
              choice === INTEREST_CHOICE_OPTIONS.LIKE
                ? 'Suka'
                : choice === INTEREST_CHOICE_OPTIONS.DISLIKE
                  ? 'Tidak Suka'
                  : 'belum terjawab';

            return (
              <button
                key={question.id}
                type="button"
                onClick={() => onSelectQuestion(question.id, targetPageIndex)}
                aria-label={`No. ${question.number}, ${choiceLabel}${isOnCurrentPage ? ', pada halaman aktif' : ''}`}
                className={cn(
                  'flex h-11 cursor-pointer flex-col items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                  isAnswered
                    ? 'border-[#0055CC] bg-[#0055CC] text-white shadow-2xs hover:bg-[#003F99]'
                    : 'border-slate-200 bg-slate-100 text-[#64748B] hover:border-[#0055CC]/50 hover:bg-[#EBF3FF]/70 hover:text-[#0055CC]',
                  isOnCurrentPage && 'ring-2 ring-[#0070F3] ring-offset-2'
                )}
              >
                <span>{question.number}</span>
                {isAnswered && (
                  <span className="text-[9px] leading-none font-medium text-blue-100">
                    {choice}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function InterestNavigatorModal({
  isOpen,
  initialPart,
  pages,
  questions,
  answers,
  currentPage,
  partStats,
  onClose,
  onSelectQuestion,
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="interest-navigator-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A1931]/45 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <InterestNavigatorContent
        initialPart={initialPart}
        pages={pages}
        questions={questions}
        answers={answers}
        currentPage={currentPage}
        partStats={partStats}
        onClose={onClose}
        onSelectQuestion={onSelectQuestion}
      />
    </div>
  );
}

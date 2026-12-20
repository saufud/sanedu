'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import {
  PAGES_PER_GROUP,
  QUESTIONS_PER_PAGE,
  TOTAL_TALENT_GROUPS,
  getGroupNumberForPage,
  getPageIndexForQuestionNumber,
  getPageNumberWithinGroup,
} from '@/data/talentQuestions';
import { cn } from '@/lib/utils';
import {
  ExitConfirmationModal,
  IncompleteAssessmentModal,
} from './AssessmentModals';
import GroupHeaderCard from './GroupHeaderCard';
import GroupTransitionCard from './GroupTransitionCard';
import QuestionCard from './QuestionCard';
import QuestionNavigatorModal from './QuestionNavigatorModal';
import StageCompletionCard from './StageCompletionCard';
import TalentAssessmentHeader from './TalentAssessmentHeader';
import useAssessmentSave from './useAssessmentSave';

export default function TalentAssessmentView({ questions, initialAnswers, sessionId }) {
  const router = useRouter();
  const [progress, setProgress] = useState(() => {
    const missing = questions.find((question) => !Object.hasOwn(initialAnswers, question.number));
    return {
      answers: initialAnswers,
      currentPage: missing ? getPageIndexForQuestionNumber(missing.number) : 0,
      transitionGroup: null,
      isCompleted: !missing,
    };
  });
  const { queueAnswer, flush, saveStatus, saveError } = useAssessmentSave(sessionId);

  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isIncompleteModalOpen, setIsIncompleteModalOpen] = useState(false);

  const { answers, currentPage, transitionGroup, isCompleted } = progress;

  const totalQuestions = questions.length;
  const totalPages = Math.ceil(totalQuestions / QUESTIONS_PER_PAGE);
  const answeredCount = Object.keys(answers).length;

  const currentGroup = getGroupNumberForPage(currentPage);
  const pageInGroup = getPageNumberWithinGroup(currentPage);
  const startIndex = currentPage * QUESTIONS_PER_PAGE;
  const visibleQuestions = questions.slice(
    startIndex,
    startIndex + QUESTIONS_PER_PAGE
  );

  // Hitung jumlah soal terjawab per kelompok (1, 2, 3)
  const groupAnsweredCounts = {};
  for (let g = 1; g <= TOTAL_TALENT_GROUPS; g += 1) {
    groupAnsweredCounts[g] = questions.filter(
      (q) => q.group === g && typeof answers[q.number] === 'number'
    ).length;
  }

  const currentGroupAnsweredCount = groupAnsweredCounts[currentGroup] || 0;

  const unansweredNumbers = questions
    .filter((q) => typeof answers[q.number] !== 'number')
    .map((q) => q.number);

  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage === totalPages - 1;
  const isEndOfGroup1Or2 =
    pageInGroup === PAGES_PER_GROUP && currentGroup < TOTAL_TALENT_GROUPS;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsNavigatorOpen(false);
        setIsExitModalOpen(false);
        setIsIncompleteModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const scrollToTopSmooth = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAnswer = (questionNumber, value) => {
    setProgress((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionNumber]: value,
      },
    }));
    queueAnswer(questions[questionNumber - 1].id, value);
  };

  const handlePreviousPage = () => {
    if (isFirstPage) return;
    setProgress((prev) => ({
      ...prev,
      currentPage: Math.max(0, prev.currentPage - 1),
      transitionGroup: null,
    }));
    scrollToTopSmooth();
  };

  const handleNextOrSubmit = async () => {
    if (isLastPage) {
      if (unansweredNumbers.length > 0) {
        setIsIncompleteModalOpen(true);
        return;
      }

      if (!(await flush())) return;
      setProgress((prev) => ({
        ...prev,
        isCompleted: true,
        transitionGroup: null,
      }));
      scrollToTopSmooth();
      return;
    }

    if (isEndOfGroup1Or2) {
      setProgress((prev) => ({
        ...prev,
        transitionGroup: currentGroup,
      }));
      scrollToTopSmooth();
      return;
    }

    setProgress((prev) => ({
      ...prev,
      currentPage: Math.min(totalPages - 1, prev.currentPage + 1),
      transitionGroup: null,
    }));
    scrollToTopSmooth();
  };

  const handleContinueFromTransition = () => {
    if (!transitionGroup) return;
    const nextGroupStartPage = transitionGroup * PAGES_PER_GROUP;
    setProgress((prev) => ({
      ...prev,
      currentPage: nextGroupStartPage,
      transitionGroup: null,
    }));
    scrollToTopSmooth();
  };

  const handleBackFromTransition = () => {
    if (!transitionGroup) return;
    const lastPageOfGroup = transitionGroup * PAGES_PER_GROUP - 1;
    setProgress((prev) => ({
      ...prev,
      currentPage: lastPageOfGroup,
      transitionGroup: null,
    }));
    scrollToTopSmooth();
  };

  const handleJumpToQuestion = (questionNumber) => {
    const targetPage = getPageIndexForQuestionNumber(questionNumber);
    setIsNavigatorOpen(false);
    setIsIncompleteModalOpen(false);

    setProgress((prev) => ({
      ...prev,
      currentPage: targetPage,
      transitionGroup: null,
      isCompleted: false,
    }));

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const element = document.getElementById(`question-${questionNumber}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          scrollToTopSmooth();
        }
      });
    });
  };

  const handleJumpToFirstUnansweredInGroup = (groupNumber) => {
    const firstMissing = questions.find(
      (q) => q.group === groupNumber && typeof answers[q.number] !== 'number'
    );
    if (firstMissing) {
      handleJumpToQuestion(firstMissing.number);
    } else {
      handleBackFromTransition();
    }
  };

  const handleExitClick = () => {
    if (isCompleted) {
      router.push('/siswa/dashboard');
      return;
    }
    setIsExitModalOpen(true);
  };

  const showQuestionFlow = !isCompleted && transitionGroup === null;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FAFAFC]">
      {/* Subtle dot-grid background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
      />
      {/* Airy radial tint selaras Hero Section & Dashboard Siswa */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(235,243,255,0.55)_0%,rgba(250,250,252,0)_75%)]"
      />

      {/* Sticky Top Header */}
      <TalentAssessmentHeader
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
        saveStatus={saveStatus}
        onExitClick={handleExitClick}
      />

      {/* Main Content */}
      <main
        className={cn(
          'relative z-10 flex flex-1 flex-col py-6 md:py-8',
          !showQuestionFlow && 'justify-center'
        )}
      >
        <div className="mx-auto w-full max-w-3xl px-4">
          {saveError && (
            <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {saveError}{' '}
              <button type="button" onClick={flush} className="font-semibold underline">Coba simpan lagi</button>
            </p>
          )}
          {isCompleted ? (
            <StageCompletionCard
              answeredCount={answeredCount}
              groupAnsweredCounts={groupAnsweredCounts}
              onReviewAnswers={() => {
                setProgress((prev) => ({
                  ...prev,
                  isCompleted: false,
                  currentPage: totalPages - 1,
                }));
                scrollToTopSmooth();
              }}
            />
          ) : transitionGroup !== null ? (
            <GroupTransitionCard
              completedGroup={transitionGroup}
              answeredCount={answeredCount}
              groupAnsweredCounts={groupAnsweredCounts}
              onContinue={handleContinueFromTransition}
              onBackToGroup={handleBackFromTransition}
              onJumpToFirstUnansweredInGroup={() =>
                handleJumpToFirstUnansweredInGroup(transitionGroup)
              }
            />
          ) : (
            <div className="space-y-4 md:space-y-5">
              {/* Header Kelompok & Panduan Skala Ringkas */}
              <GroupHeaderCard
                groupNumber={currentGroup}
                pageInGroup={pageInGroup}
                groupAnsweredCount={currentGroupAnsweredCount}
              />

              {/* Daftar 3 Kartu Pernyataan */}
              <div className="space-y-4">
                {visibleQuestions.map((question) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    selectedValue={answers[question.number]}
                    onSelect={handleSelectAnswer}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Sticky Bottom Navigation (hanya tampil saat berada di halaman soal) */}
      {showQuestionFlow && (
        <nav
          aria-label="Navigasi halaman soal"
          className="sticky bottom-0 z-20 border-t border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 sm:gap-4">
            {/* Kiri: Sebelumnya */}
            <button
              type="button"
              onClick={handlePreviousPage}
              disabled={isFirstPage}
              aria-label="Halaman sebelumnya"
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] disabled:cursor-not-allowed disabled:opacity-45 sm:px-4"
            >
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>

            {/* Tengah: Daftar Nomor */}
            <button
              type="button"
              onClick={() => setIsNavigatorOpen(true)}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#EBF3FF] px-3 py-2 text-xs font-medium text-[#0055CC] transition-colors hover:bg-[#DCEAFE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:px-4 sm:text-sm"
            >
              <LayoutGrid className="size-4 shrink-0" aria-hidden="true" />
              <span>Daftar Nomor</span>
              <span className="hidden rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-[#0055CC] tabular-nums sm:inline-flex">
                {answeredCount}/{totalQuestions}
              </span>
            </button>

            {/* Kanan: Selanjutnya / Selesai & Simpan Tahap 1 */}
            <button
              type="button"
              onClick={handleNextOrSubmit}
              className="group inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0055CC] px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition-all hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:px-5 sm:text-sm"
            >
              {isLastPage ? (
                <>
                  <span className="sm:hidden">Selesai &amp; Simpan</span>
                  <span className="hidden sm:inline">
                    Selesai &amp; Simpan Tahap 1
                  </span>
                </>
              ) : (
                <span>Selanjutnya</span>
              )}
              <ArrowRight
                className="size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </nav>
      )}

      {/* Modal / Bottom Sheet Daftar Nomor */}
      <QuestionNavigatorModal
        isOpen={isNavigatorOpen}
        questions={questions}
        answers={answers}
        currentPage={currentPage}
        onClose={() => setIsNavigatorOpen(false)}
        onSelectQuestion={handleJumpToQuestion}
      />

      {/* Modal Konfirmasi Keluar */}
      <ExitConfirmationModal
        isOpen={isExitModalOpen}
        answeredCount={answeredCount}
        onCancel={() => setIsExitModalOpen(false)}
        onConfirmExit={async () => {
          setIsExitModalOpen(false);
          if (await flush()) router.push('/siswa/dashboard');
        }}
      />

      {/* Modal Peringatan Soal Belum Lengkap */}
      <IncompleteAssessmentModal
        isOpen={isIncompleteModalOpen}
        unansweredNumbers={unansweredNumbers}
        onClose={() => setIsIncompleteModalOpen(false)}
        onJumpToQuestion={handleJumpToQuestion}
      />
    </div>
  );
}

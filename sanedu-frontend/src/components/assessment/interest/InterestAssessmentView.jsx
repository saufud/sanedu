'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import {
  INTEREST_CHOICE_OPTIONS,
  INTEREST_PARTS,
  buildInterestPages,
} from '@/data/interestQuestions';
import { cn } from '@/lib/utils';
import { apiErrorMessage, clearAuthToken } from '@/lib/axios';
import { submitAssessment } from '@/lib/studentApi';
import useAssessmentSave from '../useAssessmentSave';
import InterestAssessmentHeader from './InterestAssessmentHeader';
import InterestCompletionCard from './InterestCompletionCard';
import { ExitInterestModal, IncompleteInterestModal } from './InterestModals';
import InterestNavigatorModal from './InterestNavigatorModal';
import InterestPartHeaderCard from './InterestPartHeaderCard';
import InterestPartTransitionCard from './InterestPartTransitionCard';
import InterestQuestionList from './InterestQuestionList';

export default function InterestAssessmentView({ questions, initialAnswers, sessionId, talentComplete }) {
  const router = useRouter();
  const pages = buildInterestPages(questions);
  const totalPages = pages.length;
  const [progress, setProgress] = useState(() => {
    const firstMissing = pages.findIndex(({ questions: items }) =>
      items.some(({ id }) => !Object.hasOwn(initialAnswers, id))
    );
    return {
      answers: initialAnswers,
      currentPage: Math.max(0, firstMissing),
      transitionPart: null,
      isCompleted: firstMissing === -1,
    };
  });
  const { queueAnswer, flush, saveStatus, saveError } = useAssessmentSave(sessionId);

  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isIncompleteModalOpen, setIsIncompleteModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const { answers, currentPage, transitionPart, isCompleted } = progress;
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;
  const activePage = pages[currentPage] || pages[0];

  // Peta cepat id soal -> pageIndex untuk navigasi Daftar Nomor & validasi
  const questionPageMap = {};
  for (const page of pages) {
    for (const q of page.questions) {
      questionPageMap[q.id] = page.pageIndex;
    }
  }

  // Hitung statistik terjawab per Bagian I, II, III
  const partStats = {};
  for (const part of INTEREST_PARTS) {
    const partQuestions = questions.filter((q) => q.part === part.part);
    const partAnswered = partQuestions.filter(
      (q) =>
        answers[q.id] === INTEREST_CHOICE_OPTIONS.LIKE ||
        answers[q.id] === INTEREST_CHOICE_OPTIONS.DISLIKE
    ).length;
    partStats[part.part] = {
      answered: partAnswered,
      total: partQuestions.length,
    };
  }

  const currentPartStat = partStats[activePage.part] || {
    answered: 0,
    total: 0,
  };

  const unansweredItems = questions
    .filter(
      (q) =>
        answers[q.id] !== INTEREST_CHOICE_OPTIONS.LIKE &&
        answers[q.id] !== INTEREST_CHOICE_OPTIONS.DISLIKE
    )
    .map((question) => ({
      question,
      pageIndex: questionPageMap[question.id] ?? 0,
    }));

  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage === totalPages - 1;
  const nextPage = !isLastPage ? pages[currentPage + 1] : null;
  const isEndOfPart1Or2 =
    Boolean(nextPage) && nextPage.part !== activePage.part;

  const showQuestionList = !isCompleted && transitionPart === null;

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsNavigatorOpen(false);
        setIsExitModalOpen(false);
        setIsIncompleteModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const scrollToTopSmooth = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAnswer = (questionId, choiceValue) => {
    setProgress((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: choiceValue,
      },
    }));
    queueAnswer(questionId, choiceValue === INTEREST_CHOICE_OPTIONS.LIKE ? 1 : 0);
  };

  const handlePreviousPage = () => {
    if (isFirstPage) return;
    setProgress((prev) => ({
      ...prev,
      currentPage: Math.max(0, prev.currentPage - 1),
      transitionPart: null,
    }));
    scrollToTopSmooth();
  };

  const handleNextOrSubmit = async () => {
    if (isLastPage) {
      if (unansweredItems.length > 0) {
        setIsIncompleteModalOpen(true);
        return;
      }

      if (!(await flush())) return;
      setProgress((prev) => ({
        ...prev,
        isCompleted: true,
        transitionPart: null,
      }));
      scrollToTopSmooth();
      return;
    }

    if (isEndOfPart1Or2) {
      setProgress((prev) => ({
        ...prev,
        transitionPart: activePage.part,
      }));
      scrollToTopSmooth();
      return;
    }

    setProgress((prev) => ({
      ...prev,
      currentPage: Math.min(totalPages - 1, prev.currentPage + 1),
      transitionPart: null,
    }));
    scrollToTopSmooth();
  };

  const handleContinueFromTransition = () => {
    if (!transitionPart) return;
    const nextPartPage = pages.find((p) => p.part === transitionPart + 1);
    if (!nextPartPage) return;

    setProgress((prev) => ({
      ...prev,
      currentPage: nextPartPage.pageIndex,
      transitionPart: null,
    }));
    scrollToTopSmooth();
  };

  const handleBackFromTransition = () => {
    if (!transitionPart) return;
    let lastPageOfPart = -1;
    for (let i = pages.length - 1; i >= 0; i -= 1) {
      if (pages[i].part === transitionPart) {
        lastPageOfPart = pages[i].pageIndex;
        break;
      }
    }
    if (lastPageOfPart === -1) return;

    setProgress((prev) => ({
      ...prev,
      currentPage: lastPageOfPart,
      transitionPart: null,
    }));
    scrollToTopSmooth();
  };

  const handleJumpToQuestion = (questionId, targetPageIndex) => {
    setIsNavigatorOpen(false);
    setIsIncompleteModalOpen(false);

    setProgress((prev) => ({
      ...prev,
      currentPage: targetPageIndex,
      transitionPart: null,
      isCompleted: false,
    }));

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const rowElement = document.getElementById(
          `interest-question-${questionId}`
        );
        if (rowElement) {
          rowElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          scrollToTopSmooth();
        }
      });
    });
  };

  const handleJumpToFirstUnansweredInPart = (partNumber) => {
    const firstMissing = unansweredItems.find(
      ({ question }) => question.part === partNumber
    );
    if (firstMissing) {
      handleJumpToQuestion(firstMissing.question.id, firstMissing.pageIndex);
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

  const handleFinishAndAnalyze = async () => {
    if (isAnalyzing) return;
    if (!talentComplete) {
      setSubmitError('Selesaikan Tes Bakat sebelum mengirim asesmen.');
      return;
    }

    setSubmitError('');
    setIsAnalyzing(true);
    try {
      if (!(await flush())) return;
      await submitAssessment(sessionId);
      router.replace('/siswa/hasil');
    } catch (error) {
      const code = error.response?.data?.error?.code;
      if (error.response?.status === 401) {
        clearAuthToken();
        router.replace('/login');
      } else if (code === 'ALREADY_SUBMITTED') {
        router.replace('/siswa/hasil');
      } else if (code === 'INCOMPLETE_ANSWERS') {
        const missing = error.response.data.error.details;
        setSubmitError(Array.isArray(missing)
          ? `Jawaban belum lengkap. Nomor yang kosong: ${missing.join(', ')}.`
          : 'Jawaban belum lengkap.');
      } else {
        setSubmitError(apiErrorMessage(error, 'Asesmen gagal dikirim. Coba lagi.'));
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FAFAFC]">
      {/* Subtle dot-grid background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
      />
      {/* Airy radial tint selaras Hero Section, Dashboard & Tahap 1 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(235,243,255,0.55)_0%,rgba(250,250,252,0)_75%)]"
      />

      {/* Sticky Top Header */}
      <InterestAssessmentHeader
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
        saveStatus={saveStatus}
        onExitClick={handleExitClick}
      />

      {/* Main Content */}
      <main
        className={cn(
          'relative z-10 flex flex-1 flex-col py-6 md:py-8',
          !showQuestionList && 'justify-center'
        )}
      >
        <div className="mx-auto w-full max-w-4xl px-4">
          {saveError && (
            <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {saveError}{' '}
              <button type="button" onClick={flush} className="font-semibold underline">Coba simpan lagi</button>
            </p>
          )}
          {submitError && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{submitError}</p>}
          {isCompleted ? (
            <InterestCompletionCard
              answeredCount={answeredCount}
              totalQuestions={totalQuestions}
              partStats={partStats}
              onFinishAndAnalyze={handleFinishAndAnalyze}
              isSubmitting={isAnalyzing}
              onReviewAnswers={() => {
                setProgress((prev) => ({
                  ...prev,
                  isCompleted: false,
                  currentPage: totalPages - 1,
                }));
                scrollToTopSmooth();
              }}
            />
          ) : transitionPart !== null ? (
            <InterestPartTransitionCard
              completedPart={transitionPart}
              answeredCount={answeredCount}
              totalQuestions={totalQuestions}
              partStats={partStats}
              onContinue={handleContinueFromTransition}
              onBackToPart={handleBackFromTransition}
              onJumpToFirstUnansweredInPart={() =>
                handleJumpToFirstUnansweredInPart(transitionPart)
              }
            />
          ) : (
            <div className="space-y-4 md:space-y-5">
              {/* Header Bagian (Bagian I, II, atau III) */}
              <InterestPartHeaderCard
                partMeta={activePage.partMeta}
                pageInPart={activePage.pageInPart}
                totalPagesInPart={activePage.totalPagesInPart}
                partAnsweredCount={currentPartStat.answered}
                partTotalCount={currentPartStat.total}
              />

              {/* Daftar Pernyataan Compact (6 Baris per Halaman) */}
              <InterestQuestionList
                questions={activePage.questions}
                answers={answers}
                onSelect={handleSelectAnswer}
              />
            </div>
          )}
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      {showQuestionList && (
        <nav
          aria-label="Navigasi halaman tes minat"
          className="sticky bottom-0 z-20 border-t border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 sm:gap-4">
            {/* Kiri: Sebelumnya */}
            <button
              type="button"
              onClick={handlePreviousPage}
              disabled={isFirstPage}
              aria-label="Halaman sebelumnya"
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 sm:text-sm"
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

            {/* Kanan: Selanjutnya / Selesai */}
            <button
              type="button"
              onClick={handleNextOrSubmit}
              className="group inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0055CC] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition-all hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:px-5 sm:text-sm"
            >
              {isLastPage ? (
                <>
                  <span className="sm:hidden">Selesai &amp; Simpan</span>
                  <span className="hidden sm:inline">
                    Selesai &amp; Simpan Tahap 2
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
      <InterestNavigatorModal
        isOpen={isNavigatorOpen}
        initialPart={activePage.part}
        pages={pages}
        questions={questions}
        answers={answers}
        currentPage={currentPage}
        partStats={partStats}
        onClose={() => setIsNavigatorOpen(false)}
        onSelectQuestion={handleJumpToQuestion}
      />

      {/* Modal Konfirmasi Keluar */}
      <ExitInterestModal
        isOpen={isExitModalOpen}
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
        onCancel={() => setIsExitModalOpen(false)}
        onConfirmExit={async () => {
          setIsExitModalOpen(false);
          if (await flush()) router.push('/siswa/dashboard');
        }}
      />

      {/* Modal Peringatan Soal Belum Lengkap */}
      <IncompleteInterestModal
        isOpen={isIncompleteModalOpen}
        unansweredItems={unansweredItems}
        onClose={() => setIsIncompleteModalOpen(false)}
        onJumpToQuestion={handleJumpToQuestion}
      />
    </div>
  );
}

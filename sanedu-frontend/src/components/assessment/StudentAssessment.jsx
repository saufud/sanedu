'use client';

import Link from 'next/link';
import { AssessmentQuestionSkeleton } from '@/components/loading';
import StudentData from '@/components/dashboard/StudentData';
import { getQuestions, openAssessment, TALENT_COUNT } from '@/lib/studentApi';
import { INTEREST_CHOICE_OPTIONS, INTEREST_PARTS } from '@/data/interestQuestions';
import TalentAssessmentView from './TalentAssessmentView';
import InterestAssessmentView from './interest/InterestAssessmentView';

async function loadAssessment(signal) {
  const questions = await getQuestions(signal);
  const session = await openAssessment(signal);
  return { questions, session };
}

const BAKAT_SKELETON = <AssessmentQuestionSkeleton stage="bakat" />;
const MINAT_SKELETON = <AssessmentQuestionSkeleton stage="minat" />;

export default function StudentAssessment({ stage }) {
  const isTalent = stage === 'bakat';

  return (
    <StudentData
      load={loadAssessment}
      loadingTitle={
        isTalent
          ? 'Menyiapkan Instrumen Tes Bakat'
          : 'Menyiapkan Instrumen Tes Minat'
      }
      dataFallback={isTalent ? BAKAT_SKELETON : MINAT_SKELETON}
    >
      {({ questions, session }) => {
        if (session.status !== 'in_progress') {
          return (
            <main className="grid min-h-screen place-items-center bg-[#FAFAFC] px-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
                <p>Asesmen sudah dikirim.</p>
                <Link href="/siswa/hasil" className="mt-3 inline-block font-semibold text-[#0055CC]">
                  Lihat status hasil
                </Link>
              </div>
            </main>
          );
        }

        const saved = new Map(session.answers.map(({ question_id, value }) => [question_id, value]));
        if (stage === 'bakat') {
          const talent = questions.slice(0, TALENT_COUNT).map((question) => ({
            ...question, group: Number(question.group.at(-1)), text: question.statement,
          }));
          const initialAnswers = Object.fromEntries(
            talent.filter(({ id }) => saved.has(id)).map(({ number, id }) => [number, saved.get(id)])
          );
          return (
            <TalentAssessmentView questions={talent} initialAnswers={initialAnswers} sessionId={session.session_id} />
          );
        }

        const interest = questions.slice(TALENT_COUNT).map((question) => {
          const part = Number(question.group.at(-1));
          return { ...question, part, partTitle: INTEREST_PARTS[part - 1].partTitle };
        });
        const initialAnswers = Object.fromEntries(
          interest.filter(({ id }) => saved.has(id)).map(({ id }) => [
            id, saved.get(id) === 1 ? INTEREST_CHOICE_OPTIONS.LIKE : INTEREST_CHOICE_OPTIONS.DISLIKE,
          ])
        );
        return (
          <InterestAssessmentView
            questions={interest}
            initialAnswers={initialAnswers}
            sessionId={session.session_id}
            talentComplete={questions.slice(0, TALENT_COUNT).every(({ id }) => saved.has(id))}
          />
        );
      }}
    </StudentData>
  );
}

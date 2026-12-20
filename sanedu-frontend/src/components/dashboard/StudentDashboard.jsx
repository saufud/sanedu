'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, LogOut, ShieldCheck, X } from 'lucide-react';
import { clearAuthToken } from '@/lib/axios';
import {
  INTEREST_COUNT,
  TALENT_COUNT,
  getQuestions,
  getStudentResult,
  openAssessment,
} from '@/lib/studentApi';
import { StudentDashboardSkeleton } from '@/components/loading';
import StudentData from './StudentData';
import AssessmentHistoryView from './AssessmentHistoryView';
import AssessmentRoadmap from './AssessmentRoadmap';
import DashboardFooter from './DashboardFooter';
import DashboardHeader from './DashboardHeader';
import DashboardNavbar from './DashboardNavbar';
import ProfileAccountModal from './ProfileAccountModal';

const TOTAL_ASSESSMENT_QUESTIONS = TALENT_COUNT + INTEREST_COUNT;

async function loadDashboard(signal) {
  const result = await getStudentResult(signal);
  if (!result) {
    return {
      status: 'in_progress',
      answeredCount: 0,
      totalQuestions: TOTAL_ASSESSMENT_QUESTIONS,
      stage1Done: false,
      stage2Done: false,
      submitted: false,
      released: false,
    };
  }
  if (result.released) {
    return {
      status: 'reviewed',
      answeredCount: TOTAL_ASSESSMENT_QUESTIONS,
      totalQuestions: TOTAL_ASSESSMENT_QUESTIONS,
      stage1Done: true,
      stage2Done: true,
      submitted: true,
      released: true,
    };
  }

  const session = await openAssessment(signal);
  if (session.status !== 'in_progress') {
    return {
      status: session.status,
      answeredCount: TOTAL_ASSESSMENT_QUESTIONS,
      totalQuestions: TOTAL_ASSESSMENT_QUESTIONS,
      stage1Done: true,
      stage2Done: true,
      submitted: true,
      released: false,
    };
  }

  const questions = await getQuestions(signal);
  const savedIds = new Set(session.answers.map(({ question_id }) => question_id));
  return {
    status: 'in_progress',
    answeredCount: savedIds.size,
    totalQuestions: questions.length || TOTAL_ASSESSMENT_QUESTIONS,
    stage1Done: questions.slice(0, TALENT_COUNT).every(({ id }) => savedIds.has(id)),
    stage2Done: questions.slice(TALENT_COUNT).every(({ id }) => savedIds.has(id)),
    submitted: false,
    released: false,
  };
}

const INFO_DIALOG_CONTENT = {
  panduan: {
    title: 'Panduan Asesmen Sanedu',
    badge: 'Panduan Asesmen',
    body: 'Kerjakan Tahap 01 (Tes Bakat) dan Tahap 02 (Tes Minat) secara jujur sesuai kondisi dirimu saat ini. Jawaban tersimpan otomatis sehingga kamu dapat melanjutkannya kapan saja hingga seluruh pernyataan selesai dikirim.',
  },
  privasi: {
    title: 'Kebijakan Privasi Siswa',
    badge: 'Keamanan Data',
    body: 'Seluruh jawaban asesmen dan data akunmu dienkripsi dan hanya digunakan oleh sistem Sanedu untuk memetakan minat, bakat, serta rekomendasi jurusan. Data siswa tidak dibagikan ke pihak ketiga tanpa persetujuan.',
  },
  bantuan: {
    title: 'Pusat Bantuan Siswa',
    badge: 'Dukungan Sanedu',
    body: 'Jika mengalami kendala teknis saat mengerjakan asesmen atau ingin berkonsultasi mengenai hasil pemetaan, hubungi tim dukungan kami melalui halo@sanedu.id atau konsultan Sanedu.',
  },
};

function ModalShell({
  labelledBy,
  describedBy,
  onClose,
  maxWidthClass = 'max-w-md',
  panelClass = 'rounded-2xl border border-slate-200 shadow-2xl',
  children,
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} bg-white p-6 ${panelClass}`}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function ReleasedResultHeroBanner() {
  return (
    <section
      aria-labelledby="released-result-banner-title"
      className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0A1931] via-[#003F99] to-[#0055CC] p-7 text-white shadow-xl shadow-blue-900/15 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-sky-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-emerald-400/15 blur-3xl"
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/20 px-3.5 py-1 text-xs font-semibold text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.28)] backdrop-blur-sm">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="sanedu-soft-ping absolute inset-0 rounded-full bg-emerald-300" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-300" />
            </span>
            <span>Hasil Asesmen Sudah Terbit</span>
          </span>

          <h2
            id="released-result-banner-title"
            className="mt-3.5 text-xl leading-snug font-extrabold tracking-tight text-white sm:text-2xl"
          >
            Laporan Bakat &amp; Rekomendasi Jurusanmu Siap Dilihat
          </h2>

          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blue-100/90">
            Konsultan Sanedu telah menyelesaikan tinjauan asesmenmu. Pelajari
            pemetaan minat RIASEC, profil bakat, serta arahan jurusan secara
            lengkap.
          </p>
        </div>

        <Link
          href="/hasil"
          className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold whitespace-nowrap text-[#0055CC] shadow-md transition-all duration-150 hover:bg-[#EBF3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span>Buka Laporan Hasil</span>
          <ArrowRight
            className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}

function StudentDashboard({
  profile,
  assessmentSteps,
  assessmentProgress,
  dashboardHref = '/siswa/dashboard',
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('beranda');
  const [selectedStep, setSelectedStep] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [infoDialogKey, setInfoDialogKey] = useState(null);

  const { status, stage1Done, stage2Done, submitted, released } =
    assessmentProgress;
  const resolvedSteps = useMemo(() => {
    return assessmentSteps
      .filter((step) => step.stepNumber === 1 || step.stepNumber === 2)
      .map((step) => {
        if (step.stepNumber === 1) {
          return {
            ...step,
            status: stage1Done ? 'completed' : 'active',
            statusLabel: stage1Done ? 'Selesai' : 'Siap Dikerjakan',
          };
        }

        if (step.stepNumber === 2) {
          return {
            ...step,
            status: stage2Done
              ? 'completed'
              : stage1Done
                ? 'active'
                : 'available',
            statusLabel: stage2Done ? 'Selesai' : 'Siap Dikerjakan',
          };
        }

        return step;
      });
  }, [assessmentSteps, stage1Done, stage2Done]);

  const activeStep = resolvedSteps.find((step) => step.status === 'active');
  const allCompleted =
    resolvedSteps.length === 2 &&
    resolvedSteps.every((step) => step.status === 'completed');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedStep(null);
        setShowLogoutDialog(false);
        setInfoDialogKey(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleStartStep = (step) => {
    if (step.stepNumber !== 1 && step.stepNumber !== 2) return;
    setSelectedStep(step);
  };

  const handleConfirmStartStep = () => {
    if (!selectedStep) return;
    const { stepNumber, href } = selectedStep;
    setSelectedStep(null);

    if (stepNumber === 1) {
      router.push(href || '/siswa/tes/bakat');
      return;
    }

    if (stepNumber === 2) {
      router.push(href || '/siswa/tes/minat');
    }
  };

  const handleTabChange = (nextTab) => {
    if (nextTab === 'riwayat' && (released || submitted)) {
      router.push('/hasil');
      return;
    }
    setActiveTab(nextTab);
  };

  const handleConfirmLogout = () => {
    setShowLogoutDialog(false);
    clearAuthToken();
    router.replace('/');
  };

  const handleFooterInfoClick = (event, linkId) => {
    if (INFO_DIALOG_CONTENT[linkId]) {
      event.preventDefault();
      setInfoDialogKey(linkId);
    }
  };

  const activeInfoContent = infoDialogKey
    ? INFO_DIALOG_CONTENT[infoDialogKey]
    : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FAFAFC]">
      {/* Subtle dot-grid background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
      />
      {/* Airy radial tint matching landing hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(235,243,255,0.55)_0%,rgba(250,250,252,0)_75%)]"
      />

      <DashboardNavbar
        studentProfile={profile}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onManageProfileClick={() => setShowProfileModal(true)}
        onLogoutClick={() => setShowLogoutDialog(true)}
        dashboardHref={dashboardHref}
      />

      <main className="relative z-10 flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {activeTab === 'beranda' ? (
            <>
              {released && <ReleasedResultHeroBanner />}

              <DashboardHeader
                studentProfile={profile}
                assessmentProgress={assessmentProgress}
              />

              <AssessmentRoadmap
                assessmentSteps={resolvedSteps}
                status={status}
                submitted={submitted}
                released={released}
                onStartStep={handleStartStep}
              />
            </>
          ) : (
            <AssessmentHistoryView
              studentProfile={profile}
              activeStep={activeStep}
              allCompleted={allCompleted}
              submitted={submitted}
              released={released}
              onGoToBeranda={() => setActiveTab('beranda')}
              onStartStep={handleStartStep}
            />
          )}
        </div>
      </main>

      <DashboardFooter
        dashboardHref={dashboardHref}
        containerClassName="max-w-5xl"
        onInfoLinkClick={handleFooterInfoClick}
      />

      {/* Modal Konfirmasi Mulai Tes */}
      {selectedStep && (
        <ModalShell
          labelledBy="start-test-modal-title"
          describedBy="start-test-modal-summary"
          panelClass="rounded-3xl shadow-xl"
          onClose={() => setSelectedStep(null)}
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
              {selectedStep.badgeLabel}
            </span>
            <button
              type="button"
              aria-label="Tutup dialog"
              onClick={() => setSelectedStep(null)}
              className="cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:text-slate-600"
            >
              <X className="size-4" />
            </button>
          </div>

          <h2
            id="start-test-modal-title"
            className="mt-4 text-xl font-bold text-[#0A1931]"
          >
            {selectedStep.confirmationTitle}
          </h2>

          <p
            id="start-test-modal-summary"
            className="mt-1.5 text-sm text-[#64748B]"
          >
            {selectedStep.confirmationSummary}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedStep(null)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-slate-50"
            >
              Nanti Dulu
            </button>
            <button
              type="button"
              onClick={handleConfirmStartStep}
              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#0055CC] px-1 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-[#003F99]"
            >
              <span>Lanjutkan Sekarang</span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </button>
          </div>
        </ModalShell>
      )}

      {/* Modal Kelola Profil & Akun Siswa */}
      {showProfileModal && (
        <ProfileAccountModal
          studentProfile={profile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Modal Konfirmasi Keluar */}
      {showLogoutDialog && (
        <ModalShell
          labelledBy="logout-modal-title"
          maxWidthClass="max-w-sm"
          onClose={() => setShowLogoutDialog(false)}
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <LogOut className="size-5" />
          </div>

          <h2
            id="logout-modal-title"
            className="mt-4 text-lg font-bold text-[#0A1931]"
          >
            Keluar dari Akun Siswa?
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
            Progres asesmenmu tetap tersimpan aman di cloud untuk sesi
            berikutnya.
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setShowLogoutDialog(false)}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#0A1931] transition-colors hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmLogout}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
            >
              Ya, Keluar
            </button>
          </div>
        </ModalShell>
      )}

      {/* Modal Informasi Kebijakan / Bantuan */}
      {activeInfoContent && (
        <ModalShell
          labelledBy="info-modal-title"
          onClose={() => setInfoDialogKey(null)}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
              <ShieldCheck className="size-3.5" />
              {activeInfoContent.badge}
            </span>
            <button
              type="button"
              aria-label="Tutup dialog informasi"
              onClick={() => setInfoDialogKey(null)}
              className="cursor-pointer rounded-lg p-1 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
            >
              <X className="size-4" />
            </button>
          </div>

          <h2
            id="info-modal-title"
            className="mt-4 text-lg font-bold text-[#0A1931]"
          >
            {activeInfoContent.title}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            {activeInfoContent.body}
          </p>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => setInfoDialogKey(null)}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#0055CC] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#003F99]"
            >
              Mengerti
            </button>
          </div>
        </ModalShell>
      )}
    </div>
  );
}

const DASHBOARD_SKELETON = <StudentDashboardSkeleton />;

export default function StudentDashboardPageContent(props) {
  return (
    <StudentData
      load={loadDashboard}
      loadingTitle="Menyiapkan Ruang Asesmen Sanedu"
      dataFallback={DASHBOARD_SKELETON}
    >
      {(progress, account) => (
        <StudentDashboard
          {...props}
          assessmentProgress={progress}
          profile={{
            id: account.user_id,
            name: account.participant?.full_name || account.email,
            participantCode: account.participant?.participant_code || '',
            email: account.email,
            role: 'Siswa',
          }}
        />
      )}
    </StudentData>
  );
}

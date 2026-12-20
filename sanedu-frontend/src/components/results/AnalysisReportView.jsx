'use client';

import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import DashboardFooter from '@/components/dashboard/DashboardFooter';
import RecommendationSection from './RecommendationSection';
import RecommendedMajorsCard from './RecommendedMajorsCard';
import ReportHeader from './ReportHeader';
import ResultNavbar from './ResultNavbar';
import RiasecExplorer from './RiasecExplorer';
import TalentProfileCard from './TalentProfileCard';

const FOOTER_INFO_DIALOGS = {
  panduan: {
    title: 'Panduan Memahami Laporan Asesmen',
    badge: 'Panduan Asesmen',
    body: 'Laporan ini menggabungkan profil bakat tertinggi dan 6 dimensi minat Holland Code (RIASEC). Klik tiap dimensi pada grafik radar untuk melihat rincian skornya.',
  },
  privasi: {
    title: 'Kebijakan Privasi Siswa',
    badge: 'Keamanan Data',
    body: 'Seluruh jawaban asesmen dan laporan hasil pemetaan dienkripsi serta hanya dapat diakses oleh akun siswamu. Data tidak dibagikan ke pihak eksternal tanpa izin.',
  },
  bantuan: {
    title: 'Pusat Bantuan Siswa',
    badge: 'Dukungan Sanedu',
    body: 'Punya pertanyaan seputar interpretasi kode RIASEC atau kendala teknis? Hubungi tim dukungan kami di halo@sanedu.id atau diskusikan laporan ini bersama konsultan Sanedu.',
  },
};

function copyTextWithFallback(text) {
  if (typeof window === 'undefined') return Promise.resolve(false);

  if (
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackExecCopy(text));
  }

  return Promise.resolve(fallbackExecCopy(text));
}

function fallbackExecCopy(text) {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function ReportModalShell({ labelledBy, onClose, children }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export default function AnalysisReportView({
  report,
  dashboardHref = '/siswa/dashboard',
}) {
  const [isCopied, setIsCopied] = useState(false);
  const [infoDialogKey, setInfoDialogKey] = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!infoDialogKey) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setInfoDialogKey(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [infoDialogKey]);

  const handleShareClick = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const copied = await copyTextWithFallback(shareUrl);
    if (!copied) return;

    setIsCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setIsCopied(false);
    }, 2200);
  };

  const handleFooterInfoClick = (event, linkId) => {
    if (FOOTER_INFO_DIALOGS[linkId]) {
      event.preventDefault();
      setInfoDialogKey(linkId);
    }
  };

  const activeInfoDialog = infoDialogKey
    ? FOOTER_INFO_DIALOGS[infoDialogKey]
    : null;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FAFAFC]">
      {/* Subtle dot-grid background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(235,243,255,0.55)_0%,rgba(250,250,252,0)_75%)]"
      />

      {/* Sticky Result Navbar */}
      <ResultNavbar
        dashboardHref={dashboardHref}
        isCopied={isCopied}
        onShareClick={handleShareClick}
      />

      {/* Konten Utama Laporan Pemetaan Bakat & Minat */}
      <main className="relative z-10 flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <ReportHeader
            reportMeta={report.reportMeta}
            studentProfile={report.studentProfile}
            hollandSummary={report.hollandSummary}
            dashboardHref={dashboardHref}
            isCopied={isCopied}
            onShareClick={handleShareClick}
          />

          {report.riasecDimensions.length > 0 ? (
            <RiasecExplorer
              riasecDimensions={report.riasecDimensions}
              scores={report.scores}
              recommendationText={report.recommendationText}
            />
          ) : (
            <div className="flex flex-col gap-6">
              <TalentProfileCard scores={report.scores} />
              <RecommendedMajorsCard text={report.recommendationText} />
            </div>
          )}

          <RecommendationSection text={report.recommendationText} />
        </div>
      </main>

      {/* Footer Ringkas */}
      <DashboardFooter
        dashboardHref={dashboardHref}
        onInfoLinkClick={handleFooterInfoClick}
        className="mt-10"
      />

      {/* Modal Informasi Footer */}
      {activeInfoDialog && (
        <ReportModalShell
          labelledBy="report-info-modal-title"
          onClose={() => setInfoDialogKey(null)}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {activeInfoDialog.badge}
            </span>
            <button
              type="button"
              aria-label="Tutup dialog informasi"
              onClick={() => setInfoDialogKey(null)}
              className="cursor-pointer rounded-lg p-1 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <h2
            id="report-info-modal-title"
            className="mt-4 text-lg font-bold text-[#0A1931]"
          >
            {activeInfoDialog.title}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            {activeInfoDialog.body}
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
        </ReportModalShell>
      )}
    </div>
  );
}

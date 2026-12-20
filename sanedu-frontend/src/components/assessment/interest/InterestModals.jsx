import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  LogOut,
  X,
} from 'lucide-react';

export function ExitInterestModal({
  isOpen,
  answeredCount,
  totalQuestions,
  onCancel,
  onConfirmExit,
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-interest-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/45 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#EBF3FF] text-[#0055CC]">
            <LogOut className="size-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup dialog konfirmasi keluar"
            className="cursor-pointer rounded-lg p-1 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="exit-interest-title"
          className="mt-4 text-lg font-bold text-[#0A1931]"
        >
          Keluar ke Dashboard Siswa?
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
          Progresmu ({answeredCount} dari {totalQuestions} pernyataan) sudah
          tersimpan otomatis. Kamu bisa melanjutkan Tahap 2 kapan saja.
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>Jawaban aman tersimpan di sesi ini</span>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#0A1931] transition-colors hover:bg-slate-50"
          >
            Lanjutkan Tes
          </button>
          <button
            type="button"
            onClick={onConfirmExit}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#0055CC] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#003F99]"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export function IncompleteInterestModal({
  isOpen,
  unansweredItems,
  onClose,
  onJumpToQuestion,
}) {
  if (!isOpen) return null;

  const firstMissing = unansweredItems[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="incomplete-interest-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog peringatan"
            className="cursor-pointer rounded-lg p-1 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="incomplete-interest-title"
          className="mt-4 text-lg font-bold text-[#0A1931]"
        >
          Masih Ada {unansweredItems.length} Soal Belum Terjawab
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
          Yuk lengkapi semua pernyataan di Tes Minat sebelum menyelesaikan
          asesmen agar pemetaan RIASEC-mu akurat.
        </p>

        <div className="mt-4 max-h-36 overflow-y-auto rounded-xl border border-slate-100 bg-[#FAFAFC] p-3">
          <p className="mb-2 text-[11px] font-semibold text-[#64748B]">
            Klik nomor untuk langsung melompat:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {unansweredItems.map(({ question, pageIndex }) => (
              <button
                key={question.number}
                type="button"
                onClick={() => onJumpToQuestion(question.id, pageIndex)}
                className="inline-flex h-8 min-w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-[#0055CC] tabular-nums transition-colors hover:border-[#0055CC] hover:bg-[#EBF3FF]"
              >
                {question.number}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0A1931]"
          >
            Tutup
          </button>
          {firstMissing && (
            <button
              type="button"
              onClick={() =>
                onJumpToQuestion(
                  firstMissing.question.id,
                  firstMissing.pageIndex
                )
              }
              className="group inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0055CC] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#003F99]"
            >
              <span>Lengkapi No. {firstMissing.question.number}</span>
              <ArrowRight
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

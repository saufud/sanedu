import { CheckCircle2, Clock, Sparkles } from 'lucide-react';

export default function DashboardHeader({
  studentProfile,
  assessmentProgress = {},
}) {
  const {
    status = 'in_progress',
    answeredCount = 0,
    totalQuestions = 237,
    released = false,
  } = assessmentProgress;

  const safeTotal = totalQuestions > 0 ? totalQuestions : 237;
  const safeAnswered = Math.min(safeTotal, Math.max(0, answeredCount));
  const progressPercentage = Math.round((safeAnswered / safeTotal) * 100);
  const isSubmitted = status === 'scored' || status === 'reviewed';

  const statusBadge = released
    ? {
        icon: CheckCircle2,
        label: 'Hasil Resmi Dirilis',
        className: 'border-emerald-200/80 bg-[#ECFDF5] text-[#059669]',
      }
    : isSubmitted
      ? {
          icon: Clock,
          label: 'Dalam Tinjauan Konsultan',
          className: 'border-amber-200/70 bg-amber-50 text-amber-700',
        }
      : {
          icon: Sparkles,
          label: 'Asesmen Minat & Bakat Sanedu',
          className: 'border-[#0055CC]/15 bg-[#EBF3FF] text-[#0055CC]',
        };

  const BadgeIcon = statusBadge.icon;

  return (
    <section
      aria-labelledby="dashboard-greeting-heading"
      className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-8"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Kiri: Sapaan Nama Lengkap + Badge participant_code */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge.className}`}
            >
              <BadgeIcon className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{statusBadge.label}</span>
            </span>

            {studentProfile.participantCode && (
              <span
                aria-label={`Kode peserta ${studentProfile.participantCode}`}
                className="inline-flex items-center rounded-full border border-slate-200/90 bg-[#FAFAFC] px-3 py-1 font-mono text-xs font-semibold text-[#0A1931]"
              >
                {studentProfile.participantCode}
              </span>
            )}
          </div>

          <h1
            id="dashboard-greeting-heading"
            className="mt-4 text-2xl font-bold tracking-tight text-[#0A1931] sm:text-3xl"
          >
            Halo, {studentProfile.name}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
            {released
              ? 'Seluruh tahapan asesmen telah selesai dan laporan hasil analisismu sudah siap untuk dibaca.'
              : isSubmitted
                ? 'Seluruh jawaban asesmenmu telah tersimpan dan sedang ditinjau oleh konsultan Sanedu.'
                : 'Selesaikan dua tahapan asesmen berikut dengan tenang untuk memetakan potensi bakat dan minatmu.'}
          </p>
        </div>

        {/* Kanan: Indikator Progres Keseluruhan (Terjawab / 237 + Persentase) */}
        <div className="w-full shrink-0 rounded-2xl border border-slate-200/80 bg-[#FAFAFC] p-5 lg:w-80">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
              Progres Keseluruhan
            </p>
            <span className="text-sm font-bold text-[#0055CC] tabular-nums">
              {progressPercentage}%
            </span>
          </div>

          <p className="mt-1.5 text-lg font-bold tracking-tight text-[#0A1931] tabular-nums">
            {safeAnswered} / {safeTotal}{' '}
            <span className="text-sm font-medium text-[#64748B]">Terjawab</span>
          </p>

          <div
            role="progressbar"
            aria-label="Progres keseluruhan asesmen"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercentage}
            className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EBF3FF]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0055CC] to-[#0070F3] transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  History,
  Sparkles,
} from 'lucide-react';
import { getFirstName } from '@/lib/studentProfile';

export default function AssessmentHistoryView({
  studentProfile,
  activeStep,
  allCompleted = false,
  submitted = false,
  released = false,
  onGoToBeranda,
  onStartStep,
}) {
  return (
    <section aria-labelledby="history-heading" className="mx-auto max-w-3xl">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xs sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#EBF3FF] text-[#0055CC]">
          {allCompleted ? (
            <CheckCircle2 className="size-6" />
          ) : (
            <History className="size-6" />
          )}
        </div>

        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#0055CC]/15 bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
          <Sparkles className="size-3.5" />
          Riwayat Hasil Asesmen
        </span>

        <h1
          id="history-heading"
          className="mt-3 text-2xl font-bold tracking-tight text-[#0A1931]"
        >
          {released ? 'Laporan Hasil Asesmen' : submitted ? 'Hasil Menunggu Tinjauan' : 'Belum Ada Laporan Dirilis'}
        </h1>

        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#64748B]">
          Halo, {getFirstName(studentProfile.name)}. {released
            ? 'Laporan asesmenmu sudah bisa dibuka.'
            : submitted
              ? 'Konsultan sedang meninjau hasil asesmenmu.'
              : 'Selesaikan dan kirim kedua tahap asesmen agar hasil bisa ditinjau.'}
        </p>

        <div className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 rounded-xl border border-slate-200/70 bg-[#FAFAFC] px-4 py-3 text-xs text-[#64748B]">
          <Clock className="size-4 shrink-0 text-[#0055CC]" />
          <span>
            Status saat ini:{' '}
            <strong className="text-[#0A1931]">
              {released
                ? 'Hasil Dirilis'
                : submitted
                  ? 'Menunggu Tinjauan'
                  : allCompleted
                    ? 'Siap Dikirim'
                : activeStep
                  ? activeStep.title
                  : 'Siap Dikerjakan'}
            </strong>
          </span>
        </div>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {allCompleted ? (
            <Link
              href={submitted || released ? '/hasil' : '/siswa/tes/minat'}
              className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0055CC] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#003F99] sm:w-auto"
            >
              <span>{released ? 'Buka Laporan Hasil' : submitted ? 'Cek Status Hasil' : 'Kirim Asesmen'}</span>
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          ) : (
            activeStep && (
              <button
                type="button"
                onClick={() => onStartStep(activeStep)}
                className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0055CC] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#003F99] sm:w-auto"
              >
                <span>{activeStep.ctaLabel}</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            )
          )}

          <button
            type="button"
            onClick={onGoToBeranda}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200/80 bg-white px-5 text-sm font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 sm:w-auto"
          >
            Kembali ke Beranda Tes
          </button>
        </div>
      </div>
    </section>
  );
}

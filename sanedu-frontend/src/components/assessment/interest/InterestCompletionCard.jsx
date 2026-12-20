import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  CloudCheck,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { INTEREST_PARTS } from '@/data/interestQuestions';

export default function InterestCompletionCard({
  answeredCount,
  totalQuestions,
  partStats,
  onFinishAndAnalyze,
  isSubmitting,
  onReviewAnswers,
}) {
  return (
    <section
      aria-labelledby="interest-completion-title"
      className="mx-auto my-auto w-full max-w-xl rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-lg sm:p-8"
    >
      {/* Ikon Selesai */}
      <div className="relative mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-4 ring-emerald-50/70">
        <Award className="size-8 stroke-[2]" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#0055CC] text-white shadow-xs"
        >
          <Sparkles className="size-3" />
        </span>
      </div>

      {/* Status Tersimpan */}
      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 tabular-nums">
          <CloudCheck className="size-3.5" aria-hidden="true" />
          Tahap 2 Selesai • {answeredCount}/{totalQuestions} Tersimpan
        </span>
      </div>

      {/* Judul & Deskripsi */}
      <h1
        id="interest-completion-title"
        className="mt-4 text-2xl font-bold tracking-tight text-[#0A1931] sm:text-[26px]"
      >
        Tahap 2 Selesai!
      </h1>

      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
        Seluruh responmu di Bagian Aktivitas, Kemampuan, dan Profesi sudah aman
        tersimpan dan siap diproses menjadi Hasil Analisis &amp; Rekomendasi
        Jurusan.
      </p>

      {/* Ringkasan 3 Bagian */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {INTEREST_PARTS.map((part) => {
          const stat = partStats[part.part] || { answered: 0, total: 0 };
          return (
            <div
              key={part.part}
              className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-2.5 py-3 text-center"
            >
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#0A1931]">
                <CheckCircle2
                  className="size-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span>Bagian {part.roman}</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">
                {part.partTitle}
              </p>
              <p className="mt-1 text-xs font-semibold text-emerald-700 tabular-nums">
                {stat.answered}/{stat.total} terjawab
              </p>
            </div>
          );
        })}
      </div>

      {/* CTA Buttons */}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-center">
        <button
          type="button"
          onClick={onFinishAndAnalyze}
          disabled={isSubmitting}
          className="group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0055CC] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          <span>{isSubmitting ? 'Mengirim…' : 'Kirim & Lihat Status Hasil'}</span>
          <ArrowRight
            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>

        <Link
          href="/siswa/dashboard"
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#0A1931] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          Kembali ke Dashboard
        </Link>
      </div>

      <button
        type="button"
        onClick={onReviewAnswers}
        className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#64748B] transition-colors hover:text-[#0055CC]"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        <span>Tinjau Kembali Jawaban</span>
      </button>
    </section>
  );
}

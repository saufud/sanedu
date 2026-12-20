import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  CloudCheck,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  QUESTIONS_PER_GROUP,
  TOTAL_TALENT_GROUPS,
  TOTAL_TALENT_QUESTIONS,
} from '@/data/talentQuestions';

export default function StageCompletionCard({
  answeredCount,
  groupAnsweredCounts,
  onReviewAnswers,
}) {
  return (
    <section
      aria-labelledby="stage-completion-title"
      className="mx-auto my-auto w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm sm:p-8"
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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <CloudCheck className="size-3.5" aria-hidden="true" />
          Tahap 1 Selesai • {answeredCount}/{TOTAL_TALENT_QUESTIONS} Tersimpan
        </span>
      </div>

      {/* Judul & Ringkasan */}
      <h1
        id="stage-completion-title"
        className="mt-4 text-2xl font-bold tracking-tight text-[#0A1931] sm:text-[26px]"
      >
        Mantap! Tahap 1: Tes Bakat Selesai
      </h1>

      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
        Seluruh jawabanmu sudah aman tersimpan. Data gaya belajar dan
        kecenderungan bakatmu siap dilanjutkan ke Tahap 2 di Dashboard Siswa.
      </p>

      {/* Ringkasan Kelompok 1-3 */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {Array.from({ length: TOTAL_TALENT_GROUPS }, (_, idx) => {
          const groupNum = idx + 1;
          const count = groupAnsweredCounts[groupNum] || 0;
          return (
            <div
              key={groupNum}
              className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-2.5 py-3 text-center"
            >
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#0A1931]">
                <CheckCircle2
                  className="size-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span>Kelompok {groupNum}</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-emerald-700 tabular-nums">
                {count}/{QUESTIONS_PER_GROUP} terjawab
              </p>
            </div>
          );
        })}
      </div>

      {/* Info Tahap Selanjutnya */}
      <div className="mt-5 rounded-xl border border-[#0055CC]/15 bg-[#EBF3FF]/70 p-4 text-left">
        <p className="text-xs font-bold text-[#0055CC]">
          Langkah Berikutnya: Tahap 2 — Tes Minat
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
          Kembali ke Dashboard Siswa untuk melanjutkan ke Tahap 2 (210
          pernyataan pilihan cepat Suka / Tidak Suka) agar hasil analisis dan
          rekomendasi jurusanmu semakin akurat.
        </p>
      </div>

      {/* Tombol Aksi */}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-center">
        <Link
          href="/siswa/dashboard"
          className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0055CC] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          <span>Kembali ke Dashboard Siswa</span>
          <ArrowRight
            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        <button
          type="button"
          onClick={onReviewAnswers}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0A1931] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Tinjau Jawaban</span>
        </button>
      </div>
    </section>
  );
}

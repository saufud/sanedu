import { BookOpenCheck } from 'lucide-react';

export default function RecommendationSection({ text }) {
  const rawText = typeof text === 'string' ? text : '';
  const hasContent = rawText.trim().length > 0;

  return (
    <section
      aria-labelledby="recommendation-title"
      className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-8"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#EBF3FF] text-[#0055CC]">
          <BookOpenCheck className="size-5" aria-hidden="true" />
        </span>
        <h2
          id="recommendation-title"
          className="text-lg font-bold tracking-tight text-[#0A1931] sm:text-xl"
        >
          Rekomendasi Jurusan &amp; Arahan Konsultan
        </h2>
      </div>

      {hasContent ? (
        <div className="mt-5 text-sm leading-relaxed whitespace-pre-line text-[#0A1931] sm:text-[15px]">
          {rawText}
        </div>
      ) : (
        <p className="mt-5 text-sm leading-relaxed text-[#64748B]">
          Belum ada narasi rekomendasi tambahan dari konsultan pada laporan ini.
        </p>
      )}
    </section>
  );
}

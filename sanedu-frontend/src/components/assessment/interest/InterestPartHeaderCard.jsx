import { cn } from '@/lib/utils';

export default function InterestPartHeaderCard({
  partMeta,
  pageInPart,
  totalPagesInPart,
  partAnsweredCount,
  partTotalCount,
}) {
  const isPartComplete =
    partTotalCount > 0 && partAnsweredCount === partTotalCount;

  return (
    <section
      aria-label={`Informasi ${partMeta.badgeLabel}`}
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs md:p-5"
    >
      {/* Baris Atas: Badge Bagian + Info Halaman + Counter Terjawab */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="inline-flex items-center rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
          {partMeta.badgeLabel}
        </span>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B] sm:text-[13px]">
          <span className="tabular-nums">
            Halaman {pageInPart} dari {totalPagesInPart}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            •
          </span>
          <span
            className={cn(
              'font-semibold tabular-nums',
              isPartComplete ? 'text-emerald-700' : 'text-[#0A1931]'
            )}
          >
            {partAnsweredCount} dari {partTotalCount} terjawab
          </span>
        </div>
      </div>

      {/* Instruksi Singkat */}
      <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
        Pilih <strong className="font-semibold text-[#0A1931]">Suka</strong>{' '}
        jika kamu tertarik dengan kegiatan/profesi ini, atau{' '}
        <strong className="font-semibold text-[#0A1931]">Tidak Suka</strong>{' '}
        jika kurang tertarik atau bersikap netral.
      </p>
    </section>
  );
}

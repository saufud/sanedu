import { CheckCircle2, Clock, Compass, Users } from 'lucide-react';
import { ADMIN_ASSESSMENT_STATUS } from '@/lib/adminStudentResults';
import { cn } from '@/lib/utils';

const cardClasses =
  'flex min-h-38 min-w-0 flex-col items-start rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs sm:p-5';

export default function AdminOverview({
  overview,
  statusFilter,
  onFilterChange,
}) {
  const cards = [
    {
      label: 'Total Siswa Terdaftar',
      value: overview.registered,
      icon: Users,
      tone: 'bg-[#EBF3FF] text-[#0055CC]',
      filter: 'all',
    },
    {
      label: 'Tes Selesai',
      value: overview.completed,
      icon: CheckCircle2,
      tone: 'bg-[#EBF3FF] text-[#0055CC]',
      filter: ADMIN_ASSESSMENT_STATUS.COMPLETED,
      note: 'Hasil AI terbit',
    },
    {
      label: 'Sedang Mengerjakan',
      value: overview.inProgress,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
      filter: ADMIN_ASSESSMENT_STATUS.IN_PROGRESS,
    },
    {
      label: 'Minat Dominan Terbanyak',
      value: overview.dominantInterest.label,
      icon: Compass,
      tone: 'bg-[#EBF3FF] text-[#0070F3]',
      note: `${overview.dominantInterest.share}% dari total selesai`,
    },
  ];

  return (
    <section aria-labelledby="admin-overview-title">
      <h2
        id="admin-overview-title"
        className="mb-3.5 text-base font-bold tracking-tight sm:text-lg"
      >
        Ringkasan Asesmen
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone, filter, note }) => {
          const contents = (
            <>
              <span className="mb-3 flex w-full flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    'grid size-9 place-items-center rounded-xl',
                    tone
                  )}
                >
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
                {filter === 'all' && (
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold whitespace-nowrap text-emerald-700">
                    +{overview.registeredThisWeek} minggu ini
                  </span>
                )}
              </span>
              <span className="text-xs font-semibold text-[#64748B]">
                {label}
              </span>
              <span
                className={cn(
                  'mt-1 font-extrabold tracking-tight',
                  filter
                    ? 'text-3xl leading-none tabular-nums'
                    : 'text-lg leading-7'
                )}
              >
                {value}
              </span>
              {note && (
                <span className="mt-1.5 text-xs text-[#64748B]">{note}</span>
              )}
            </>
          );

          return filter ? (
            <button
              key={label}
              type="button"
              aria-pressed={statusFilter === filter}
              aria-controls="admin-students-table"
              onClick={() => onFilterChange(filter)}
              className={cn(
                cardClasses,
                'cursor-pointer transition-colors hover:border-[#0070F3]/45 aria-pressed:border-[#0055CC]/50 aria-pressed:bg-[#F8FAFF]'
              )}
            >
              {contents}
            </button>
          ) : (
            <div key={label} className={cardClasses}>
              {contents}
            </div>
          );
        })}
      </div>
    </section>
  );
}

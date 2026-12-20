import { useRef } from 'react';
import { ArrowUpRight, Search, SearchX, X } from 'lucide-react';
import {
  ADMIN_ASSESSMENT_STATUS,
  formatAdminDate,
  getRiasecRecap,
  getTopRiasecScores,
} from '@/lib/adminStudentResults';
import { cn } from '@/lib/utils';
import AssessmentStatusBadge from './AssessmentStatusBadge';

const statusFilters = [
  { value: 'all', label: 'Semua' },
  { value: ADMIN_ASSESSMENT_STATUS.COMPLETED, label: 'Selesai' },
  { value: ADMIN_ASSESSMENT_STATUS.IN_PROGRESS, label: 'Berjalan' },
  { value: ADMIN_ASSESSMENT_STATUS.NOT_STARTED, label: 'Belum Mulai' },
];

const columns = [
  'Siswa',
  'Status Asesmen',
  'Skor Dominan',
  'Rekomendasi Jurusan AI #1',
  'Tanggal Selesai',
  'Aksi',
];

function StudentRow({ student, onSelect }) {
  const completed = student.status === ADMIN_ASSESSMENT_STATUS.COMPLETED;
  const topScores = completed
    ? getTopRiasecScores(getRiasecRecap(student.riasecScores))
    : [];
  const recommendation = completed ? student.recommendations[0] : null;
  const initials = student.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');

  return (
    <tr
      className="cursor-pointer border-b border-slate-100 transition-colors last:border-0 hover:bg-[#F7FAFF]"
      onClick={(event) => {
        event.currentTarget
          .querySelector('button')
          .focus({ preventScroll: true });
        onSelect(student);
      }}
    >
      <th scope="row" className="px-4 py-3.5 text-left md:pl-5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-[#EBF3FF] text-xs font-bold text-[#0055CC]"
          >
            {initials}
          </span>
          <div>
            <p className="text-sm font-semibold whitespace-nowrap text-[#0A1931]">
              {student.name}
            </p>
            <p className="mt-1 text-xs font-medium text-[#64748B]">
              {student.email}
            </p>
          </div>
        </div>
      </th>
      <td className="px-3 py-3.5">
        <AssessmentStatusBadge status={student.status} />
      </td>
      <td className="px-3 py-3.5">
        {completed ? (
          <div className="flex gap-1.5">
            {topScores.map(({ code, percentage }) => (
              <span
                key={code}
                className="rounded-md bg-[#EBF3FF] px-2 py-1 text-xs font-semibold whitespace-nowrap text-[#0055CC] tabular-nums"
              >
                {code}: {percentage}
              </span>
            ))}
          </div>
        ) : (
          '—'
        )}
      </td>
      <td className="px-3 py-3.5">
        {recommendation ? (
          <span className="font-semibold text-[#0A1931]">
            {recommendation.title}{' '}
            <span className="font-medium whitespace-nowrap text-[#64748B]">
              ({recommendation.match}%)
            </span>
          </span>
        ) : (
          '—'
        )}
      </td>
      <td className="px-3 py-3.5 whitespace-nowrap tabular-nums">
        {completed ? (
          <time dateTime={student.completedAt}>
            {formatAdminDate(student.completedAt)}
          </time>
        ) : (
          '—'
        )}
      </td>
      <td className="px-4 py-3.5 text-right md:pr-5">
        <button
          type="button"
          aria-label={`Lihat Detail — ${student.name}`}
          aria-haspopup="dialog"
          onClick={(event) => {
            event.stopPropagation();
            onSelect(student);
          }}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#0A1931] transition-colors hover:border-[#0055CC] hover:text-[#0055CC]"
        >
          Lihat Detail
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </button>
      </td>
    </tr>
  );
}

export default function AdminStudentsTable({
  students,
  totalStudents,
  search,
  onSearchChange,
  statusFilter,
  onFilterChange,
  onSelect,
}) {
  const searchInputRef = useRef(null);

  return (
    <section aria-labelledby="admin-students-title" className="mt-7">
      <h2
        id="admin-students-title"
        className="mb-3.5 text-base font-bold tracking-tight sm:text-lg"
      >
        Data &amp; Hasil Siswa
      </h2>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center md:p-5">
          <div className="relative w-full min-w-0 sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#64748B]"
            />
            <input
              ref={searchInputRef}
              type="search"
              aria-label="Cari nama atau email siswa"
              aria-controls="admin-students-table"
              placeholder="Cari nama atau email siswa..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-9 text-sm text-[#0A1931] placeholder:text-[#64748B] focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => {
                  onSearchChange('');
                  searchInputRef.current.focus();
                }}
                className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[#64748B] hover:bg-slate-100 hover:text-[#0A1931]"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter status asesmen"
            className="flex shrink-0 flex-wrap gap-1.5 sm:justify-end"
          >
            {statusFilters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={statusFilter === value}
                aria-controls="admin-students-table"
                onClick={() => onFilterChange(value)}
                className={cn(
                  'min-h-9 cursor-pointer rounded-full px-3 text-xs font-semibold whitespace-nowrap transition-colors',
                  statusFilter === value
                    ? 'bg-[#0055CC] text-white hover:bg-[#003F99]'
                    : 'bg-slate-100 text-[#64748B] hover:bg-[#EBF3FF] hover:text-[#0055CC]'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          id="admin-students-table"
          role="region"
          aria-labelledby="admin-students-title"
          tabIndex={0}
          className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0055CC]"
        >
          {students.length ? (
            <table className="w-full min-w-[900px] text-left text-xs text-[#64748B]">
              <thead className="border-b border-slate-100 bg-slate-50/90">
                <tr>
                  {columns.map((label, index) => (
                    <th
                      key={label}
                      scope="col"
                      className={cn(
                        'px-3 py-3 text-xs font-semibold whitespace-nowrap',
                        index === 0 && 'pl-4 md:pl-5',
                        index === columns.length - 1 &&
                          'pr-4 text-right md:pr-5'
                      )}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <StudentRow
                    key={student.id}
                    student={student}
                    onSelect={onSelect}
                  />
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center px-4 py-12 text-center">
              <span className="grid size-10 place-items-center rounded-xl bg-[#EBF3FF] text-[#0055CC]">
                <SearchX aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-[#0A1931]">
                Tidak ada siswa yang cocok
              </p>
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onFilterChange('all');
                  searchInputRef.current.focus();
                }}
                className="mt-2 cursor-pointer text-sm font-semibold text-[#0055CC] hover:underline"
              >
                Reset pencarian dan filter
              </button>
            </div>
          )}
        </div>

        <p
          role="status"
          className="border-t border-slate-100 px-4 py-3 text-xs font-medium text-[#64748B] md:px-5"
        >
          Menampilkan{' '}
          <span className="font-bold text-[#0A1931]">{students.length}</span>{' '}
          dari {totalStudents} siswa
        </p>
      </div>
    </section>
  );
}

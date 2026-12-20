'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ConsultantTableSkeleton } from '@/components/loading';
import {
  ASSESSMENT_DIMENSION_OPTIONS,
  REVIEW_STATUS_META,
  formatShortDate,
} from '@/lib/consultantFormatters';
import { cn } from '@/lib/utils';
import SessionsKpiCards from './SessionsKpiCards';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua Status' },
  { value: 'in_progress', label: 'Sedang Mengerjakan' },
  { value: 'scored', label: 'Menunggu Tinjauan' },
  { value: 'reviewed', label: 'Sudah Ditinjau' },
];

const RELEASED_OPTIONS = [
  { value: 'all', label: 'Semua Status Rilis' },
  { value: 'false', label: 'Belum Dirilis' },
  { value: 'true', label: 'Sudah Dirilis' },
];

const REVIEW_STATUS_OPTIONS = [
  { value: 'all', label: 'Semua Status Review' },
  { value: 'none', label: 'Belum Direview' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'edited', label: 'Disunting' },
  { value: 'rejected', label: 'Ditolak' },
];

const ASSESSMENT_STATUS_STYLE = {
  in_progress: {
    label: 'Sedang Mengerjakan',
    className: 'bg-amber-50 text-amber-700',
  },
  scored: {
    label: 'Menunggu Tinjauan',
    className: 'bg-[#EBF3FF] text-[#0055CC]',
  },
  reviewed: {
    label: 'Sudah Ditinjau',
    className: 'bg-emerald-50 text-emerald-700',
  },
};

const TALENT_DIMENSION_OPTIONS = ASSESSMENT_DIMENSION_OPTIONS.filter(
  (dim) => dim.domain === 'talent'
);
const INTEREST_DIMENSION_OPTIONS = ASSESSMENT_DIMENSION_OPTIONS.filter(
  (dim) => dim.domain === 'interest'
);

function FilterPopoverPanel({
  initialFilters,
  onApply,
  onReset,
  onClose,
}) {
  const [draft, setDraft] = useState(() => ({
    status: initialFilters.status || 'all',
    released: initialFilters.released || 'all',
    review_status: initialFilters.review_status || 'all',
    top_category: initialFilters.top_category || 'all',
    major: initialFilters.major || '',
  }));

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-label="Filter daftar sesi"
      className="absolute right-0 z-30 mt-2 w-80 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xl sm:w-96"
    >
      <div className="mb-3.5 flex items-center justify-between">
        <p className="text-sm font-bold text-[#0A1931]">Filter Sesi</p>
        <button
          type="button"
          aria-label="Tutup panel filter"
          onClick={onClose}
          className="grid size-7 cursor-pointer place-items-center rounded-lg text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="space-y-3.5">
        <div>
          <label
            htmlFor="popover-filter-status"
            className="mb-1.5 block text-xs font-semibold text-[#0A1931]"
          >
            Status Sesi
          </label>
          <select
            id="popover-filter-status"
            value={draft.status}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, status: event.target.value }))
            }
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0A1931] transition-colors hover:border-slate-300 focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="popover-filter-released"
            className="mb-1.5 block text-xs font-semibold text-[#0A1931]"
          >
            Status Rilis
          </label>
          <select
            id="popover-filter-released"
            value={draft.released}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, released: event.target.value }))
            }
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0A1931] transition-colors hover:border-slate-300 focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20"
          >
            {RELEASED_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="popover-filter-review"
            className="mb-1.5 block text-xs font-semibold text-[#0A1931]"
          >
            Status Review
          </label>
          <select
            id="popover-filter-review"
            value={draft.review_status}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                review_status: event.target.value,
              }))
            }
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0A1931] transition-colors hover:border-slate-300 focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20"
          >
            {REVIEW_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="popover-filter-top-category"
            className="mb-1.5 block text-xs font-semibold text-[#0A1931]"
          >
            Kategori Teratas
          </label>
          <select
            id="popover-filter-top-category"
            value={draft.top_category}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                top_category: event.target.value,
              }))
            }
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0A1931] transition-colors hover:border-slate-300 focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20"
          >
            <option value="all">Semua Kategori</option>
            <optgroup label="Tes Bakat (Talent)">
              {TALENT_DIMENSION_OPTIONS.map((dim) => (
                <option key={dim.code} value={dim.code}>
                  {dim.code} — {dim.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Tes Minat (RIASEC)">
              {INTEREST_DIMENSION_OPTIONS.map((dim) => (
                <option key={dim.code} value={dim.code}>
                  {dim.code} — {dim.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div>
          <label
            htmlFor="popover-filter-major"
            className="mb-1.5 block text-xs font-semibold text-[#0A1931]"
          >
            Rekomendasi Jurusan
          </label>
          <input
            id="popover-filter-major"
            type="text"
            maxLength={150}
            value={draft.major}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                major: event.target.value,
              }))
            }
            placeholder="Contoh: Teknik Informatika"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0A1931] transition-colors placeholder:text-[#64748B] hover:border-slate-300 focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20"
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
        <button
          type="button"
          onClick={() => {
            onReset();
            onClose();
          }}
          className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl px-3 text-xs font-semibold text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
        >
          Reset Filter
        </button>
        <button
          type="button"
          onClick={() => {
            onApply({
              ...draft,
              major: draft.major.trim(),
            });
            onClose();
          }}
          className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99]"
        >
          Terapkan
        </button>
      </div>
    </div>
  );
}

export default function SessionsModule({
  sessions,
  meta,
  summary,
  summaryLoading = false,
  loading,
  error = null,
  filters,
  onFiltersChange,
  onResetFilters,
  onRetry,
  onPageChange,
  onOpenDetail,
}) {
  const searchInputRef = useRef(null);
  const filterPopoverRef = useRef(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const activeFilterCount = [
    filters.status !== 'all',
    filters.released !== 'all',
    filters.review_status !== 'all',
    filters.top_category !== 'all',
    Boolean(filters.major?.trim()),
  ].filter(Boolean).length;

  const hasAnyFilter = activeFilterCount > 0 || Boolean(filters.q?.trim());

  // Tutup popover saat klik di luar area tombol/panel filter
  useEffect(() => {
    if (!filterOpen) return undefined;
    const handlePointerDown = (event) => {
      if (
        filterPopoverRef.current &&
        !filterPopoverRef.current.contains(event.target)
      ) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [filterOpen]);

  const startIndex =
    meta.total === 0 ? 0 : (meta.page - 1) * meta.page_size + 1;
  const endIndex =
    meta.total === 0 ? 0 : Math.min(meta.total, startIndex + sessions.length - 1);

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards Ringkas */}
      <SessionsKpiCards
        summary={summary}
        loading={summaryLoading}
        activeFilters={filters}
        onSelectPreset={(preset) => {
          setFilterOpen(false);
          onFiltersChange({ ...filters, ...preset, page: 1 });
        }}
      />

      {/* Kartu Tabel Daftar Sesi */}
      <section
        aria-label="Daftar sesi asesmen siswa"
        className="rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        {/* Toolbar 1 Baris: Search (Kiri) + Tombol Filter Popover (Kanan) */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]"
            />
            <input
              ref={searchInputRef}
              type="search"
              maxLength={150}
              aria-label="Cari nama atau kode peserta"
              placeholder="Cari nama atau kode peserta..."
              value={filters.q}
              onChange={(event) =>
                onFiltersChange({ ...filters, q: event.target.value, page: 1 })
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#FAFAFC] pr-9 pl-10 text-sm text-[#0A1931] transition-colors placeholder:text-[#64748B] focus:bg-white focus-visible:border-[#0055CC] focus-visible:outline-2 focus-visible:outline-[#0055CC]/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.q && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => {
                  onFiltersChange({ ...filters, q: '', page: 1 });
                  searchInputRef.current?.focus();
                }}
                className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[#64748B] hover:bg-slate-200/70 hover:text-[#0A1931]"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            )}
          </div>

          <div ref={filterPopoverRef} className="relative self-end sm:self-auto">
            <button
              type="button"
              aria-expanded={filterOpen}
              aria-haspopup="dialog"
              onClick={() => setFilterOpen((prev) => !prev)}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-medium transition-colors',
                filterOpen || activeFilterCount > 0
                  ? 'border-[#0055CC]/40 bg-[#EBF3FF]/40 text-[#0055CC]'
                  : 'border-slate-200 text-[#0A1931] hover:bg-slate-50'
              )}
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#0055CC] text-[11px] font-bold text-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {filterOpen && (
              <FilterPopoverPanel
                key={`${filters.status}-${filters.released}-${filters.review_status}-${filters.top_category}-${filters.major}`}
                initialFilters={filters}
                onApply={(nextValues) =>
                  onFiltersChange({ ...filters, ...nextValues, page: 1 })
                }
                onReset={() =>
                  onFiltersChange({
                    ...filters,
                    status: 'all',
                    released: 'all',
                    review_status: 'all',
                    top_category: 'all',
                    major: '',
                    page: 1,
                  })
                }
                onClose={() => setFilterOpen(false)}
              />
            )}
          </div>
        </div>

        {/* Tabel 5 Kolom Utama yang Lega */}
        <div className="relative overflow-x-auto">
          {loading ? (
            <ConsultantTableSkeleton rows={5} variant="sessions" />
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center px-6 py-14 text-center"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-rose-50 text-rose-600">
                <AlertCircle aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-[#0A1931]">
                Gagal Memuat Daftar Sesi
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">
                {error}
              </p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99]"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  <span>Muat Ulang</span>
                </button>
              )}
            </div>
          ) : sessions.length > 0 ? (
            <table className="w-full min-w-[740px] text-left text-sm text-[#64748B]">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-[#64748B]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">
                    Peserta
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Status Asesmen
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Draf Jurusan Utama
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Status Rilis
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.map((item) => {
                  const sessionId = item.session_id;
                  const statusStyle =
                    ASSESSMENT_STATUS_STYLE[item.status] ||
                    ASSESSMENT_STATUS_STYLE.in_progress;
                  const primaryMajor =
                    Array.isArray(item.recommended_majors) &&
                    item.recommended_majors[0]?.major
                      ? item.recommended_majors[0]
                      : null;
                  const showAiDot =
                    item.ai_status === 'pending' || item.ai_status === 'failed';
                  const reviewMeta = item.review_status
                    ? REVIEW_STATUS_META[item.review_status]
                    : null;
                  const topCategories = Array.isArray(item.top_categories)
                    ? item.top_categories
                    : [];

                  return (
                    <tr
                      key={sessionId}
                      onClick={() => {
                        if (sessionId) onOpenDetail(sessionId, item);
                      }}
                      className="cursor-pointer transition-colors hover:bg-[#F8FBFF]"
                    >
                      {/* 1. Peserta */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#0A1931]">
                          {item.full_name || 'Tanpa Nama'}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
                          <span className="font-mono">
                            {item.participant_code || '-'}
                          </span>
                          {item.created_at && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span>{formatShortDate(item.created_at)}</span>
                            </>
                          )}
                        </div>
                        {topCategories.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1">
                            {topCategories.slice(0, 3).map((cat) => (
                              <span
                                key={cat}
                                className="rounded bg-[#EBF3FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0055CC]"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* 2. Status Asesmen */}
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap',
                            statusStyle.className
                          )}
                        >
                          <span>{statusStyle.label}</span>
                          {showAiDot && (
                            <span
                              title={
                                item.ai_status === 'pending'
                                  ? 'AI sedang memproses draf'
                                  : 'Proses AI gagal, perlu generate ulang'
                              }
                              aria-label={
                                item.ai_status === 'pending'
                                  ? 'AI sedang memproses draf'
                                  : 'Proses AI gagal'
                              }
                              className={cn(
                                'size-2 shrink-0 rounded-full',
                                item.ai_status === 'pending'
                                  ? 'animate-pulse bg-amber-500'
                                  : 'bg-rose-500'
                              )}
                            />
                          )}
                        </span>
                        {(reviewMeta || item.review_outdated) && (
                          <p className="mt-1 text-[11px] text-[#64748B]">
                            {reviewMeta ? `Review: ${reviewMeta.label}` : null}
                            {reviewMeta && item.review_outdated ? ' • ' : null}
                            {item.review_outdated ? (
                              <span className="font-semibold text-amber-700">
                                Draf diperbarui
                              </span>
                            ) : null}
                          </p>
                        )}
                      </td>

                      {/* 3. Draf Jurusan Utama */}
                      <td className="px-5 py-4">
                        {primaryMajor ? (
                          <div>
                            <p className="font-semibold text-[#0A1931]">
                              {primaryMajor.major}
                            </p>
                            {primaryMajor.field && (
                              <p className="mt-0.5 text-xs text-[#64748B]">
                                {primaryMajor.field}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">-</span>
                        )}
                      </td>

                      {/* 4. Status Rilis */}
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap',
                            item.released
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          )}
                        >
                          {item.released ? 'Sudah Dirilis' : 'Belum Dirilis'}
                        </span>
                      </td>

                      {/* 5. Aksi */}
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={!sessionId}
                          onClick={(event) => {
                            event.stopPropagation();
                            if (sessionId) onOpenDetail(sessionId, item);
                          }}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#0A1931] transition-all hover:border-[#0055CC] hover:text-[#0055CC] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Tinjau
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-[#EBF3FF] text-[#0055CC]">
                <SearchX aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-[#0A1931]">
                {hasAnyFilter
                  ? 'Tidak ada sesi yang sesuai filter'
                  : 'Belum ada sesi asesmen'}
              </p>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-3 inline-flex h-9 cursor-pointer items-center rounded-xl bg-[#0055CC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#003F99]"
                >
                  Reset Filter
                </button>
              )}
            </div>
          )}
        </div>

        {/* Paginasi Minimalis */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs text-[#64748B] sm:flex-row">
          <p className="tabular-nums">
            {meta.total > 0 && sessions.length > 0 ? (
              <>
                Menampilkan{' '}
                <span className="font-semibold text-[#0A1931]">
                  {startIndex}–{endIndex}
                </span>{' '}
                dari{' '}
                <span className="font-semibold text-[#0A1931]">
                  {meta.total}
                </span>{' '}
                sesi (Halaman{' '}
                <span className="font-semibold text-[#0A1931]">
                  {meta.page}
                </span>{' '}
                dari{' '}
                <span className="font-semibold text-[#0A1931]">
                  {meta.total_pages}
                </span>
                )
              </>
            ) : (
              'Menampilkan 0 sesi'
            )}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={meta.page <= 1 || loading}
              onClick={() => onPageChange(meta.page - 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0A1931] transition-colors hover:border-[#0055CC] hover:text-[#0055CC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft aria-hidden="true" className="size-3.5" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={meta.page >= meta.total_pages || loading}
              onClick={() => onPageChange(meta.page + 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0A1931] transition-colors hover:border-[#0055CC] hover:text-[#0055CC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Berikutnya</span>
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

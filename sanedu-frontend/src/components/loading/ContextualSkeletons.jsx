import Image from 'next/image';
import { cn } from '@/lib/utils';

function DotGridBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(235,243,255,0.55)_0%,rgba(250,250,252,0)_75%)]"
      />
    </>
  );
}

/**
 * Reusable skeleton card for assessment stages & dashboard modules.
 */
export function AssessmentCardSkeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs',
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="h-6 w-24 rounded-full bg-[#EBF3FF]/70" />
        <div className="h-6 w-28 rounded-full bg-slate-100" />
      </div>

      <div className="mt-4 h-6 w-3/5 rounded-lg bg-slate-100" />

      <div className="mt-3 space-y-2">
        <div className="h-4 w-full rounded-lg bg-slate-100" />
        <div className="h-4 w-5/6 rounded-lg bg-slate-100" />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <div className="h-7 w-28 rounded-full bg-slate-100" />
        <div className="h-7 w-24 rounded-full bg-slate-100" />
        <div className="h-7 w-20 rounded-full bg-slate-100" />
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
        <div className="h-4 w-32 rounded-lg bg-slate-100" />
        <div className="h-10 w-40 rounded-full bg-[#EBF3FF]/70" />
      </div>
    </div>
  );
}

/**
 * Contextual full-page skeleton for Student Dashboard (/siswa/dashboard).
 */
export function StudentDashboardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative flex min-h-screen flex-col bg-[#FAFAFC]"
    >
      <span className="sr-only">Memuat dashboard asesmen siswa Sanedu</span>
      <DotGridBackdrop />

      {/* Sticky Top Navbar Shell */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/saneedu.png"
              alt="Logo Sanedu"
              width={36}
              height={36}
              loading="eager"
              className="size-8 shrink-0 object-contain sm:size-9"
            />
            <div className="space-y-1">
              <span className="block text-lg leading-none font-bold tracking-tight text-[#0A1931]">
                Sanedu
              </span>
              <span className="hidden text-[11px] leading-none font-medium text-[#64748B] sm:block">
                Portal Tes Minat Bakat Siswa
              </span>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden animate-pulse items-center gap-1.5 rounded-full bg-slate-100/80 p-1 md:flex"
          >
            <div className="h-8 w-28 rounded-full bg-[#EBF3FF]/70" />
            <div className="h-8 w-28 rounded-full bg-white" />
          </div>

          <div
            aria-hidden="true"
            className="flex animate-pulse items-center gap-2.5"
          >
            <div className="size-9 rounded-full bg-[#EBF3FF]/70" />
            <div className="hidden space-y-1.5 sm:block">
              <div className="h-3.5 w-24 rounded-lg bg-slate-100" />
              <div className="h-2.5 w-14 rounded-lg bg-slate-100" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Skeleton — Single-Column Centered Workspace */}
      <main className="relative z-10 flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {/* Welcome Header Skeleton */}
          <div
            aria-hidden="true"
            className="mb-8 animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-40 rounded-full bg-[#EBF3FF]/70" />
                  <div className="h-6 w-24 rounded-full bg-slate-100" />
                </div>
                <div className="h-8 w-64 rounded-lg bg-slate-100 sm:w-80" />
                <div className="h-4 w-full max-w-lg rounded-lg bg-slate-100" />
              </div>
              <div className="w-full space-y-2.5 rounded-2xl border border-slate-100 bg-[#FAFAFC] p-5 lg:w-80">
                <div className="flex items-center justify-between">
                  <div className="h-3.5 w-32 rounded-lg bg-slate-100" />
                  <div className="h-4 w-10 rounded-full bg-[#EBF3FF]/70" />
                </div>
                <div className="h-6 w-36 rounded-lg bg-slate-100" />
                <div className="h-2.5 w-full rounded-full bg-[#EBF3FF]/70" />
              </div>
            </div>
          </div>

          {/* Stepper Skeleton */}
          <div
            aria-hidden="true"
            className="mb-6 h-16 animate-pulse rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs"
          />

          {/* 2-Card Equal Grid Skeleton */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <AssessmentCardSkeleton className="p-7 sm:p-8" />
            <AssessmentCardSkeleton className="p-7 sm:p-8" />
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * Contextual skeleton for Talent & Interest Assessment pages while fetching GET /questions.
 */
export function AssessmentQuestionSkeleton({ stage = 'bakat', cardCount = 3 }) {
  const isInterest = stage === 'minat';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative flex min-h-screen flex-col bg-[#FAFAFC]"
    >
      <span className="sr-only">
        {isInterest
          ? 'Memuat daftar pernyataan Tes Minat RIASEC'
          : 'Memuat daftar pernyataan Tes Bakat'}
      </span>
      <DotGridBackdrop />

      {/* Sticky Assessment Header Shell */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-3xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-4">
          <div className="flex items-center gap-2">
            <Image
              src="/images/saneedu.png"
              alt="Logo Sanedu"
              width={32}
              height={32}
              loading="eager"
              className="size-8 shrink-0 object-contain"
            />
            <span className="text-base font-bold tracking-tight text-[#0A1931] sm:text-lg">
              Sanedu
            </span>
          </div>

          <div
            aria-hidden="true"
            className="min-w-0 flex-1 animate-pulse sm:max-w-[240px]"
          >
            <div className="mb-1.5 flex justify-between">
              <div className="h-3 w-16 rounded-lg bg-slate-100" />
              <div className="h-3 w-8 rounded-lg bg-[#EBF3FF]/70" />
            </div>
            <div className="h-2 w-full rounded-full bg-[#EBF3FF]/70" />
          </div>

          <div
            aria-hidden="true"
            className="flex animate-pulse items-center gap-2"
          >
            <div className="h-8 w-24 rounded-full bg-slate-100" />
            <div className="h-8 w-16 rounded-xl bg-slate-100" />
          </div>
        </div>

        {/* Stepper Bar Placeholder */}
        <div className="border-t border-slate-100 bg-[#FAFAFC]/80">
          <div
            aria-hidden="true"
            className="mx-auto flex max-w-3xl animate-pulse items-center justify-center gap-3 px-4 py-2"
          >
            <div className="h-6 w-28 rounded-full bg-[#EBF3FF]/70" />
            <div className="h-3 w-3 rounded-full bg-slate-200" />
            <div className="h-6 w-28 rounded-full bg-slate-100" />
          </div>
        </div>
      </header>

      {/* Main Question Area Skeleton */}
      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-8">
        {/* Group / Part Header Card */}
        <div
          aria-hidden="true"
          className="mb-6 animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-6 w-32 rounded-full bg-[#EBF3FF]/70" />
            <div className="h-5 w-24 rounded-full bg-slate-100" />
          </div>
          <div className="mt-4 h-6 w-2/3 rounded-lg bg-slate-100" />
          <div className="mt-2.5 h-4 w-full max-w-lg rounded-lg bg-slate-100" />
        </div>

        {/* Question Cards */}
        <div aria-hidden="true" className="space-y-4">
          {Array.from({ length: cardCount }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <div className="size-8 shrink-0 rounded-full bg-[#EBF3FF]/70" />
                <div className="flex-1 space-y-2.5 pt-1">
                  <div className="h-4 w-11/12 rounded-lg bg-slate-100" />
                  <div className="h-4 w-2/3 rounded-lg bg-slate-100" />
                </div>
              </div>

              {isInterest ? (
                <div className="mt-5 flex flex-wrap items-center gap-3 pl-11">
                  <div className="h-10 w-32 rounded-full bg-[#EBF3FF]/70" />
                  <div className="h-10 w-36 rounded-full bg-slate-100" />
                </div>
              ) : (
                <div className="mt-6 flex items-center justify-between gap-2 px-1 sm:px-6">
                  {[0, 1, 2, 3, 4].map((dot) => (
                    <div
                      key={dot}
                      className="flex flex-col items-center gap-2"
                    >
                      <div className="size-10 rounded-full bg-[#EBF3FF]/70 sm:size-11" />
                      <div className="h-2.5 w-10 rounded-lg bg-slate-100" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Navigation Bar Skeleton */}
        <div
          aria-hidden="true"
          className="mt-6 flex animate-pulse items-center justify-between gap-3 rounded-3xl border border-slate-200/70 bg-white p-4 shadow-xs"
        >
          <div className="h-10 w-28 rounded-full bg-slate-100" />
          <div className="h-10 w-28 rounded-full bg-slate-100" />
          <div className="h-10 w-36 rounded-full bg-[#EBF3FF]/70" />
        </div>
      </main>
    </div>
  );
}

/**
 * Reusable contextual skeleton for Analysis Report / Results (GET /results/me).
 */
export function ResultReportSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative flex min-h-screen flex-col bg-[#FAFAFC]"
    >
      <span className="sr-only">Memuat laporan hasil analisis asesmen</span>
      <DotGridBackdrop />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="space-y-6">
          <div className="animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <div className="h-6 w-36 rounded-full bg-[#EBF3FF]/70" />
                <div className="h-8 w-64 rounded-lg bg-slate-100" />
                <div className="h-4 w-80 max-w-full rounded-lg bg-slate-100" />
              </div>
              <div className="h-11 w-40 rounded-full bg-[#EBF3FF]/70" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs lg:col-span-7">
              <div className="h-5 w-48 rounded-lg bg-slate-100" />
              <div className="mx-auto my-8 size-56 rounded-full bg-[#EBF3FF]/60" />
              <div className="grid grid-cols-3 gap-3">
                <div className="h-14 rounded-2xl bg-slate-100" />
                <div className="h-14 rounded-2xl bg-slate-100" />
                <div className="h-14 rounded-2xl bg-slate-100" />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-5">
              <AssessmentCardSkeleton />
              <div className="animate-pulse rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs">
                <div className="h-5 w-44 rounded-lg bg-slate-100" />
                <div className="mt-4 space-y-3">
                  <div className="h-3.5 w-full rounded-lg bg-slate-100" />
                  <div className="h-3.5 w-11/12 rounded-lg bg-slate-100" />
                  <div className="h-3.5 w-4/5 rounded-lg bg-slate-100" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * Contextual 5-row table skeleton for Consultant Dashboard (GET /admin/sessions & GET /users).
 */
export function ConsultantTableSkeleton({ rows = 5, variant = 'sessions' }) {
  const isUsers = variant === 'users';

  const headers = isUsers
    ? ['Nama Lengkap', 'Email', 'Peran', 'Kode Peserta', 'Aksi']
    : [
        'Peserta',
        'Status Asesmen',
        'Draf Jurusan Utama',
        'Status Rilis',
        'Aksi',
      ];

  return (
    <div role="status" aria-live="polite" aria-busy="true" className="w-full">
      <span className="sr-only">
        {isUsers
          ? 'Memuat daftar pengguna konsultan dan siswa'
          : 'Memuat daftar sesi asesmen peserta'}
      </span>

      <table className="w-full min-w-[740px] text-left text-sm text-[#64748B]">
        <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-[#64748B]">
          <tr>
            {headers.map((header, idx) => (
              <th
                key={header}
                scope="col"
                className={cn(
                  'px-5 py-3.5',
                  idx === headers.length - 1 && 'text-right'
                )}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody aria-hidden="true" className="divide-y divide-slate-100">
          {Array.from({ length: rows }).map((_, rowIdx) => (
            <tr key={rowIdx} className="animate-pulse">
              {/* Column 1: Circular Avatar + Name/Code text bars */}
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="size-9 shrink-0 rounded-full bg-[#EBF3FF]/70" />
                  <div className="space-y-2">
                    <div className="h-4 w-36 rounded-lg bg-slate-100" />
                    <div className="h-3 w-24 rounded-lg bg-slate-100" />
                  </div>
                </div>
              </td>

              {/* Column 2 */}
              <td className="px-5 py-4">
                {isUsers ? (
                  <div className="h-4 w-44 rounded-lg bg-slate-100" />
                ) : (
                  <div className="h-6 w-28 rounded-full bg-[#EBF3FF]/70" />
                )}
              </td>

              {/* Column 3 */}
              <td className="px-5 py-4">
                {isUsers ? (
                  <div className="h-6 w-20 rounded-full bg-[#EBF3FF]/70" />
                ) : (
                  <div className="space-y-2">
                    <div className="h-4 w-40 rounded-lg bg-slate-100" />
                    <div className="h-3 w-28 rounded-lg bg-slate-100" />
                  </div>
                )}
              </td>

              {/* Column 4 */}
              <td className="px-5 py-4">
                {isUsers ? (
                  <div className="h-6 w-24 rounded-lg bg-slate-100" />
                ) : (
                  <div className="h-6 w-24 rounded-full bg-slate-100" />
                )}
              </td>

              {/* Column 5: Action Placeholder */}
              <td className="px-5 py-4 text-right">
                {isUsers ? (
                  <div className="inline-flex items-center gap-1.5">
                    <div className="size-8 rounded-lg bg-slate-100" />
                    <div className="size-8 rounded-lg bg-slate-100" />
                  </div>
                ) : (
                  <div className="ml-auto h-8 w-20 rounded-full bg-[#EBF3FF]/70" />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Contextual skeleton for SessionDetailDrawer body in Consultant Dashboard.
 */
export function SessionDetailSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex-1 space-y-6 p-5 sm:p-6"
    >
      <span className="sr-only">Memuat detail sesi asesmen peserta</span>

      <div aria-hidden="true" className="animate-pulse space-y-5">
        {/* Score Summary Grid Skeleton */}
        <div className="rounded-3xl border border-slate-200/70 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="h-5 w-44 rounded-lg bg-slate-100" />
            <div className="h-6 w-24 rounded-full bg-[#EBF3FF]/70" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="space-y-2 rounded-2xl border border-slate-100 bg-[#FAFAFC] p-3.5"
              >
                <div className="h-3.5 w-16 rounded-lg bg-slate-100" />
                <div className="h-5 w-12 rounded-lg bg-[#EBF3FF]/70" />
                <div className="h-1.5 w-full rounded-full bg-slate-100" />
              </div>
            ))}
          </div>
        </div>

        {/* Recommendation Draft Card Skeleton */}
        <div className="rounded-3xl border border-slate-200/70 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="h-5 w-48 rounded-lg bg-slate-100" />
            <div className="h-8 w-28 rounded-full bg-[#EBF3FF]/70" />
          </div>
          <div className="mt-4 space-y-2.5">
            <div className="h-4 w-full rounded-lg bg-slate-100" />
            <div className="h-4 w-11/12 rounded-lg bg-slate-100" />
            <div className="h-4 w-5/6 rounded-lg bg-slate-100" />
            <div className="h-4 w-3/4 rounded-lg bg-slate-100" />
          </div>
          <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <div className="h-9 w-28 rounded-full bg-slate-100" />
            <div className="h-9 w-36 rounded-full bg-[#EBF3FF]/70" />
          </div>
        </div>
      </div>
    </div>
  );
}

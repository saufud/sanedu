'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Compass,
  Radar,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const RIASEC_PREVIEW_BARS = [
  { label: 'Investigative', score: 92 },
  { label: 'Artistic', score: 85 },
];

const LOGIN_STAGE_PREVIEWS = [
  {
    badge: 'Tahap 01',
    title: 'Tahap 01: Tes Bakat',
    detail: '27 pernyataan • Skala 1–5',
    icon: ClipboardList,
  },
  {
    badge: 'Tahap 02',
    title: 'Tahap 02: Tes Minat RIASEC',
    detail: '210 pernyataan • Suka / Tidak Suka',
    icon: Compass,
  },
];

export default function AuthLayout({ children }) {
  const pathname = usePathname();
  const isRegister = pathname === '/register';

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-clip bg-[#FAFAFC] p-4 sm:p-6 md:p-8">
      {/* Subtle dot-grid background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(235,243,255,0.65)_0%,rgba(250,250,252,0)_75%)]"
      />

      {/* Main Floating Split-Card Container */}
      <div className="relative z-10 flex min-h-[600px] w-full max-w-5xl overflow-hidden rounded-[32px] border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50">
        {/* Form Side (Desktop: Left on Register, Right on Login) */}
        <main
          className={cn(
            'relative z-10 flex w-full flex-col justify-center p-6 transition-all duration-700 ease-in-out will-change-transform motion-reduce:transition-none sm:p-8 lg:w-1/2 lg:p-10 xl:p-12',
            isRegister ? 'lg:translate-x-0' : 'lg:translate-x-full'
          )}
        >
          {/* Compact Mobile Header (< lg): <- Beranda di kiri, Logo Sanedu di kanan */}
          <header className="mb-7 flex items-center justify-between border-b border-slate-100 pb-4 lg:hidden">
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-[#FAFAFC] px-3 py-1.5 text-xs font-medium text-[#64748B] transition-colors hover:border-[#0055CC]/30 hover:bg-[#EBF3FF]/60 hover:text-[#0055CC]"
            >
              <ArrowLeft
                className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Beranda</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0055CC]"
            >
              <Image
                src="/images/saneedu.png"
                alt="Logo Sanedu"
                width={28}
                height={28}
                loading="eager"
                className="size-7 shrink-0 object-contain"
              />
              <span className="text-base font-bold tracking-tight text-[#0A1931]">
                Sanedu
              </span>
            </Link>
          </header>

          {/* Animated Form Slot */}
          <div className="mx-auto w-full max-w-md">
            <div
              key={pathname}
              className={cn(
                'animate-in fade-in fill-mode-both duration-500 ease-out motion-reduce:animate-none',
                isRegister ? 'slide-in-from-left-4' : 'slide-in-from-right-4'
              )}
            >
              {children}
            </div>
          </div>
        </main>

        {/* Sliding Blue Visual Overlay Panel (Desktop lg+ only) */}
        <aside
          aria-label="Informasi platform Sanedu"
          className={cn(
            'relative z-20 hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0055CC] to-[#003F99] p-8 text-white transition-all duration-700 ease-in-out will-change-transform motion-reduce:transition-none lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-1/2 xl:p-10',
            isRegister ? 'lg:translate-x-full' : 'lg:translate-x-0'
          )}
        >
          {/* Subtle decorative texture & glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff_1.15px,transparent_1.15px)] [background-size:22px_22px] opacity-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-sky-300/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-[#0A1931]/30 blur-3xl"
          />

          {/* Top Bar: Back to Home Pill */}
          <div className="relative z-10">
            <Link
              href="/"
              className="group inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ArrowLeft
                className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>

          {/* Center Brand Logo & Mode-Specific Headline */}
          <div
            key={isRegister ? 'brand-register' : 'brand-login'}
            className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both relative z-10 my-auto py-6 duration-500 ease-out motion-reduce:animate-none"
          >
            <div className="flex w-fit items-center gap-2.5 rounded-2xl bg-white px-4 py-2 shadow-lg shadow-blue-950/20">
              <Image
                src="/images/saneedu.png"
                alt="Logo Sanedu"
                width={32}
                height={32}
                loading="eager"
                className="size-8 shrink-0 object-contain"
              />
              <span className="text-lg font-bold tracking-tight text-[#0A1931]">
                Sanedu
              </span>
            </div>

            {isRegister ? (
              <>
                <h2 className="mt-6 text-3xl leading-tight font-extrabold tracking-tight text-white">
                  Mulai Langkah Masa Depanmu
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-blue-100/90">
                  Buat akun gratis dalam 1 menit dan dapatkan pemetaan minat
                  bakat RIASEC secara instan.
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-6 text-3xl leading-tight font-extrabold tracking-tight text-white">
                  Selamat Datang Kembali
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-blue-100/90">
                  Masuk untuk melanjutkan progres tes bakat &amp; minatmu atau
                  melihat laporan hasil analisis.
                </p>
              </>
            )}
          </div>

          {/* Bottom Preview Cards (Mode-Specific) */}
          <div
            key={isRegister ? 'preview-register' : 'preview-login'}
            className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both relative z-10 duration-500 ease-out motion-reduce:animate-none"
          >
            {isRegister ? (
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
                {/* Preview 1: Rekomendasi Jurusan */}
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md xl:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0055CC]">
                      <CheckCircle2
                        className="size-3 text-emerald-600"
                        aria-hidden="true"
                      />
                      95% Cocok
                    </span>
                    <span className="text-[11px] font-medium text-blue-100/85">
                      Rekomendasi Jurusan
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-snug font-bold text-white">
                    Sistem Informasi &amp; Sains Data
                  </p>
                  <p className="mt-1.5 text-[11px] text-blue-100/80">
                    Selaras dengan profil bakat &amp; minat RIASEC
                  </p>
                </div>

                {/* Preview 2: Peta RIASEC */}
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md xl:col-span-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-white">Peta RIASEC</p>
                    <Radar
                      className="size-3.5 text-blue-100"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {RIASEC_PREVIEW_BARS.map((item) => (
                      <div key={item.label}>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-blue-100/90">
                            {item.label}
                          </span>
                          <span className="font-bold text-white tabular-nums">
                            {item.score}%
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                          <div
                            className="h-full rounded-full bg-white"
                            style={{ width: `${item.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-white">
                    Ringkasan Tahapan Tes
                  </p>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-blue-50">
                    2 Tahap
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {LOGIN_STAGE_PREVIEWS.map((stage) => {
                    const Icon = stage.icon;
                    return (
                      <div
                        key={stage.badge}
                        className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-3 py-2.5"
                      >
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
                          <Icon className="size-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {stage.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-blue-100/85">
                            {stage.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

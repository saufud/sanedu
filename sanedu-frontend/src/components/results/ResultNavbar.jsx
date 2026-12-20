'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ResultNavbar({
  dashboardHref = '/siswa/dashboard',
  isCopied = false,
  onShareClick,
  showShare = true,
}) {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        {/* Kiri: Logo + Brand Sanedu */}
        <Link
          href={dashboardHref}
          className="group inline-flex min-w-0 shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0055CC]"
        >
          <Image
            src="/images/saneedu.png"
            alt="Logo Sanedu"
            width={36}
            height={36}
            loading="eager"
            className="size-8 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 sm:size-9"
          />
          <div className="min-w-0">
            <span className="block text-base leading-none font-bold tracking-tight text-[#0A1931] sm:text-lg">
              Sanedu
            </span>
            <p className="mt-0.5 hidden text-[11px] leading-none font-medium text-[#64748B] sm:block">
              Portal Tes Minat Bakat Siswa
            </p>
          </div>
        </Link>

        {/* Tengah: Navigasi Segmented Pill (Desktop) */}
        <nav
          aria-label="Navigasi dashboard siswa"
          className="hidden items-center rounded-full bg-slate-100/80 p-1 md:flex"
        >
          <Link
            href={dashboardHref}
            className="rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-[#64748B] transition-colors duration-150 hover:text-[#0A1931] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
          >
            Beranda Tes
          </Link>
          <button
            type="button"
            aria-current="page"
            onClick={handleScrollTop}
            className="cursor-pointer rounded-full bg-[#0055CC] px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
          >
            Riwayat Hasil
          </button>
        </nav>

        {/* Kanan: Tombol Bagikan (saat hasil sudah terbit) */}
        <div className="flex shrink-0 items-center gap-2">
          {showShare && onShareClick ? (
            <button
              type="button"
              onClick={onShareClick}
              aria-live="polite"
              className={cn(
                'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] sm:px-4 sm:text-sm',
                isCopied
                  ? 'border-emerald-200 bg-[#ECFDF5] text-[#059669]'
                  : 'border-slate-200/80 bg-white text-[#0A1931] hover:border-[#0055CC]/40 hover:bg-[#EBF3FF]/60 hover:text-[#0055CC]'
              )}
            >
              {isCopied ? (
                <>
                  <Check className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Tautan Disalin</span>
                </>
              ) : (
                <>
                  <Share2 className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Bagikan</span>
                </>
              )}
            </button>
          ) : (
            <Link
              href={dashboardHref}
              className="inline-flex h-9 items-center justify-center rounded-full border border-slate-200/80 bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-[#0A1931] transition-colors hover:bg-slate-50 sm:text-sm"
            >
              Beranda Tes
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Segmented Pill Bar */}
      <div className="border-t border-slate-200/60 px-4 py-2 md:hidden">
        <nav
          aria-label="Navigasi dashboard seluler"
          className="grid grid-cols-2 rounded-full bg-slate-100/80 p-1"
        >
          <Link
            href={dashboardHref}
            className="flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold text-[#64748B] transition-colors hover:text-[#0A1931]"
          >
            Beranda Tes
          </Link>
          <button
            type="button"
            aria-current="page"
            onClick={handleScrollTop}
            className="cursor-pointer rounded-full bg-[#0055CC] px-3 py-1.5 text-xs font-semibold text-white shadow-sm"
          >
            Riwayat Hasil
          </button>
        </nav>
      </div>
    </header>
  );
}

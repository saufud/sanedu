'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { BarChart3, ClipboardList, Compass } from 'lucide-react';
import { cn } from '@/lib/utils';

export const DEFAULT_LOADING_MESSAGES = [
  'Menyelaraskan data profil dan progres tesmu...',
  'Memuat instrumen pemetaan bakat dan minat RIASEC...',
  'Menyiapkan tampilan laporan analisis...',
];

const STATUS_ICONS = [Compass, ClipboardList, BarChart3];

export default function FullPageLoader({
  title = 'Menyiapkan Ruang Asesmen Sanedu',
  messages = DEFAULT_LOADING_MESSAGES,
  intervalMs = 1500,
  className,
}) {
  const safeMessages =
    Array.isArray(messages) && messages.length > 0
      ? messages
      : DEFAULT_LOADING_MESSAGES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (safeMessages.length <= 1) return undefined;

    let swapTimer;
    const cycleTimer = setInterval(() => {
      setIsVisible(false);
      swapTimer = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % safeMessages.length);
        setIsVisible(true);
      }, 220);
    }, intervalMs);

    return () => {
      clearInterval(cycleTimer);
      if (swapTimer) clearTimeout(swapTimer);
    };
  }, [safeMessages.length, intervalMs]);

  const currentMessage = safeMessages[activeIndex % safeMessages.length];
  const StatusIcon = STATUS_ICONS[activeIndex % STATUS_ICONS.length];

  return (
    <main
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        'relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#FAFAFC] p-6',
        className
      )}
    >
      {/* Subtle dot-grid background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-55"
      />
      {/* Soft radial blue tint matching Sanedu surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(235,243,255,0.75)_0%,rgba(250,250,252,0)_75%)]"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {/* Animasi Pulse & Orbit Ring pada Logo Sanedu */}
        <div className="relative flex items-center justify-center">
          {/* Outer soft ping halo */}
          <span
            aria-hidden="true"
            className="sanedu-soft-ping pointer-events-none absolute -inset-3 rounded-[30px] border border-[#0055CC]/25 bg-[#EBF3FF]/60"
          />

          {/* Subtle ambient glow */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-[28px] bg-[#EBF3FF]/80 blur-sm"
          />

          {/* Thin rotating gradient orbit border ring */}
          <div className="relative overflow-hidden rounded-[26px] p-[2px]">
            <div
              aria-hidden="true"
              className="sanedu-orbit-ring pointer-events-none absolute -inset-6 bg-[conic-gradient(from_0deg,transparent_0deg,#EBF3FF_120deg,#0070F3_250deg,#0055CC_330deg,transparent_360deg)]"
            />

            {/* White rounded logo container */}
            <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-slate-200/80 bg-white shadow-lg shadow-blue-900/5">
              <Image
                src="/images/saneedu.png"
                alt="Logo Sanedu"
                width={46}
                height={46}
                priority
                className="size-11 object-contain"
              />
            </div>
          </div>
        </div>

        {/* Teks Status Dinamis */}
        <h1 className="mt-6 text-base font-bold tracking-tight text-[#0A1931]">
          {title}
        </h1>

        <p
          className={cn(
            'mt-1.5 inline-flex min-h-[20px] items-center justify-center gap-1.5 text-sm text-[#64748B] transition-opacity duration-300',
            isVisible ? 'opacity-100' : 'opacity-0'
          )}
        >
          <StatusIcon
            aria-hidden="true"
            className="size-3.5 shrink-0 text-[#0070F3]"
          />
          <span>{currentMessage}</span>
        </p>

        {/* Indeterminate Progress Bar Minimalis */}
        <div
          aria-hidden="true"
          className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-[#EBF3FF]"
        >
          <div className="sanedu-progress-bar h-full w-20 rounded-full bg-gradient-to-r from-[#0055CC] via-[#0070F3] to-[#0055CC]" />
        </div>
      </div>
    </main>
  );
}

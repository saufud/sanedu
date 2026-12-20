import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  GraduationCap,
  Radar,
  Sparkles,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { DEFAULT_STUDENT_PROFILE } from '@/lib/studentProfile';
import { cn } from '@/lib/utils';
import RiasecRadarCard from './RiasecRadarCard';

const SANEDU_HIGHLIGHT_ITEMS = [
  {
    icon: Sparkles,
    label: 'Hasil Instan AI',
  },
  {
    icon: Radar,
    label: 'Grafik RIASEC',
  },
  {
    icon: GraduationCap,
    label: 'Rekomendasi Jurusan',
  },
];

function StickyStudentCard() {
  return (
    <div className="group pointer-events-auto relative hidden w-[220px] select-none lg:absolute lg:top-5 lg:left-4 lg:block xl:top-8 xl:left-8 xl:w-[248px] 2xl:top-12 2xl:left-10 2xl:w-[264px]">
      {/* Yellow pastel sticky note with red pin */}
      <div className="relative -rotate-3 rounded-xl border border-amber-300/60 bg-[#FEF08A] px-3.5 pt-5 pb-6 shadow-[0_14px_30px_-10px_rgba(10,25,49,0.14)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1 2xl:px-4 2xl:pt-6 2xl:pb-7">
        {/* Decorative red push-pin */}
        <span
          aria-hidden="true"
          className="absolute -top-2 left-1/2 flex -translate-x-1/2 flex-col items-center"
        >
          <span className="relative size-4 rounded-full bg-rose-500 shadow-[0_3px_6px_rgba(225,29,72,0.45)] ring-2 ring-rose-200/80">
            <span className="absolute top-0.5 left-1 size-1.5 rounded-full bg-rose-200/90" />
          </span>
          <span className="h-1.5 w-0.5 rounded-b-full bg-slate-400/80" />
        </span>

        <p className="text-[12.5px] leading-relaxed font-medium text-amber-950/90 italic">
          &ldquo;Kenali minat aslimu sebelum salah pilih jurusan kuliah!&rdquo;
        </p>
      </div>

      {/* Overlapping student profile mini card */}
      <div className="relative z-10 -mt-4 ml-5 flex w-fit rotate-2 items-center gap-2.5 rounded-2xl border border-slate-200/85 bg-white px-3.5 py-2.5 shadow-[0_14px_30px_-10px_rgba(10,25,49,0.14)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:rotate-1">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0055CC] text-xs font-bold text-white shadow-xs">
          BS
        </span>
        <p className="text-xs leading-tight font-bold text-[#0A1931]">
          {DEFAULT_STUDENT_PROFILE.name}
        </p>
      </div>
    </div>
  );
}

function AiAnalysisCard({ className }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-[0_18px_40px_-12px_rgba(10,25,49,0.12)] backdrop-blur-xs transition-all duration-300',
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
          <Check className="size-4 stroke-[2.5]" />
        </span>
        <div>
          <p className="text-xs leading-tight font-bold text-[#0A1931]">
            Analisis AI Selesai
          </p>
          <p className="mt-0.5 text-[11px] leading-tight text-[#64748B]">
            Akurasi kecocokan 95%
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-[#0055CC]/12 bg-[#EBF3FF]/75 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#0055CC] px-2 py-0.5 text-[10px] font-semibold text-white">
            95% Cocok
          </span>
          <span className="text-[10px] font-semibold text-[#0055CC]">
            Pilihan Utama
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-snug font-bold text-[#0A1931]">
          Teknik Informatika &amp; Sains Data
        </p>
      </div>
    </div>
  );
}

function SaneduFeaturesFloatingCard({ className }) {
  return (
    <div
      className={cn(
        'group rounded-2xl border border-slate-200/80 bg-white/95 p-3.5 shadow-[0_18px_40px_-12px_rgba(10,25,49,0.12)] backdrop-blur-xs transition-all duration-300',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#0A1931]">Keunggulan AI Sanedu</p>
        <span className="size-2 rounded-full bg-[#0070F3]" aria-hidden="true" />
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {SANEDU_HIGHLIGHT_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex flex-col items-center text-center"
            >
              <div className="flex size-10 items-center justify-center rounded-xl border border-slate-100 bg-white text-[#0055CC] shadow-md shadow-slate-900/6 transition-transform duration-200 group-hover:scale-[1.03] 2xl:size-11">
                <Icon className="size-[18px] text-[#0070F3] 2xl:size-5" />
              </div>
              <span className="mt-1.5 text-[10px] leading-tight font-semibold text-[#64748B]">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <section
      id="beranda"
      className="relative scroll-mt-16 overflow-hidden border-b border-slate-200/60 bg-[#FAFAFC]"
    >
      {/* Subtle dot-grid background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1.15px,transparent_1.15px)] [background-size:24px_24px] opacity-65"
      />
      {/* Airy radial glow behind center content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_45%,rgba(255,255,255,0.92)_0%,rgba(235,243,255,0.45)_45%,rgba(250,250,252,0)_80%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 pt-10 pb-12 sm:px-6 sm:pt-12 sm:pb-14 md:pt-14 md:pb-16 lg:flex lg:h-[min(calc(100svh-4rem),1020px)] lg:min-h-[560px] lg:flex-col lg:items-center lg:justify-center lg:px-8 lg:pt-8 lg:pb-14">
        {/* Top-left floating sticky note + student card (desktop) */}
        <StickyStudentCard />

        {/* Centered Hero Content */}
        <div className="relative z-10 mx-auto flex max-w-[740px] flex-col items-center text-center">
          {/* Floating Brand Icon */}
          <div className="flex size-15 items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-lg shadow-slate-900/8 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:size-[68px] sm:p-3 2xl:size-[72px]">
            <Image
              src="/images/saneedu.png"
              alt="Logo Sanedu"
              width={52}
              height={52}
              loading="eager"
              className="size-full object-contain"
            />
          </div>

          {/* 2-Line Bold & Expressive Headline */}
          <h1 className="mt-4 text-[clamp(1.625rem,6.6vw,2.25rem)] leading-[1.14] tracking-tight sm:mt-6 sm:text-[2.65rem] md:text-5xl lg:text-[2.55rem] xl:text-[3rem] 2xl:text-[3.4rem]">
            <span className="block font-extrabold text-[#0A1931]">
              Kenali Potensi Aslimu,
            </span>
            <span className="mt-1 block bg-gradient-to-r from-[#0055CC] to-[#0070F3] bg-clip-text font-semibold text-transparent">
              Pilih Jurusan Tanpa Ragu.
            </span>
          </h1>

          {/* Concise Centered Subheadline (max 2 lines on desktop) */}
          <p className="mt-3.5 max-w-md text-[13.5px] leading-relaxed text-[#64748B] sm:mt-4 sm:max-w-[580px] sm:text-[15px] lg:max-w-[590px] xl:max-w-[680px] 2xl:max-w-[730px] 2xl:text-base">
            Selesaikan 2 tahap tes minat dan bakat interaktif (Tes Bakat &amp;
            Tes Minat) untuk siswa SMA/SMK. Dapatkan grafik potensi, profil
            kepribadian, hingga rekomendasi jurusan kuliah dalam hitungan detik.
          </p>

          {/* Single Centered Primary CTA */}
          <div className="mt-6 sm:mt-7 2xl:mt-8">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'group h-11 rounded-xl bg-[#0055CC] px-7 text-[15px] font-semibold text-white shadow-[0_12px_28px_-6px_rgba(0,85,204,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#003F99] hover:shadow-[0_16px_32px_-6px_rgba(0,63,153,0.5)] sm:h-12'
              )}
            >
              <span>Mulai Tes Sekarang</span>
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Summary cards on mobile/tablet (< lg) that promote to corners on desktop (lg+) */}
        <div className="relative z-10 mx-auto mt-8 grid w-full max-w-[400px] grid-cols-1 gap-3.5 sm:mt-10 sm:max-w-2xl sm:grid-cols-12 sm:items-stretch sm:gap-4 lg:contents">
          <div className="flex flex-col gap-3.5 sm:col-span-5 sm:gap-4 lg:contents">
            {/* Top-right floating AI completion & recommendation card */}
            <AiAnalysisCard className="hover:-translate-y-0.5 lg:absolute lg:top-6 lg:right-4 lg:w-[238px] lg:rotate-3 lg:hover:-translate-y-1 lg:hover:rotate-1 xl:top-8 xl:right-8 xl:w-[266px] 2xl:top-12 2xl:right-10 2xl:w-[282px]" />

            {/* Bottom-right Sanedu AI highlights card (tablet Bento + desktop corner) */}
            <SaneduFeaturesFloatingCard className="hidden sm:block sm:hover:-translate-y-0.5 lg:absolute lg:right-4 lg:bottom-8 lg:w-[246px] lg:rotate-3 lg:hover:-translate-y-1 lg:hover:rotate-1 xl:right-8 xl:bottom-10 xl:w-[276px] 2xl:right-10 2xl:bottom-14 2xl:w-[292px] 2xl:p-4" />
          </div>

          {/* Bottom-left compact RIASEC radar card */}
          <RiasecRadarCard
            id="contoh-hasil"
            className="scroll-mt-24 hover:-translate-y-0.5 sm:col-span-7 sm:h-full sm:justify-between lg:absolute lg:bottom-6 lg:left-4 lg:h-auto lg:w-[260px] lg:-rotate-3 lg:hover:-translate-y-1 lg:hover:-rotate-1 xl:bottom-8 xl:left-8 xl:w-[292px] 2xl:bottom-12 2xl:left-10 2xl:w-[312px]"
          />
        </div>
      </div>
    </section>
  );
}

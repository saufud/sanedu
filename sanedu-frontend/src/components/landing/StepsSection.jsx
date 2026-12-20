import { Sparkles } from 'lucide-react';
import { badgeVariants } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  InterestTogglePreview,
  TalentScalePreview,
} from './StepPreviewWidgets';

export default function StepsSection() {
  return (
    <section id="alur-tes" className="scroll-mt-16 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered section header */}
        <div className="mx-auto max-w-2xl text-center">
          <span
            className={cn(
              badgeVariants({ variant: 'outline' }),
              'h-auto rounded-full border-[#0055CC]/20 bg-[#EBF3FF] px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#0055CC] uppercase'
            )}
          >
            Tahapan Asesmen
          </span>

          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0A1931] sm:text-3xl">
            Alur Tes Seru &amp; Hasil Langsung Keluar
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            Cukup 2 tahap tes (Tes Bakat dan Tes Minat) yang dirancang santai,
            bertahap, dan bebas stres khusus untuk pelajar SMA/SMK.
          </p>
        </div>

        {/* 2 Test Stages + Instant Analysis Result */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Tahap 01: Tes Bakat */}
          <Card className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm ring-0 transition-all duration-300 hover:border-[#0055CC]/30 hover:shadow-md md:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    badgeVariants({ variant: 'default' }),
                    'h-auto rounded-full bg-[#0055CC] px-3.5 py-1 text-xs font-semibold text-white'
                  )}
                >
                  Tahap 01
                </span>
                <span className="text-xs font-medium text-slate-400">
                  27 Pernyataan
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold text-[#0A1931]">
                Tes Bakat
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
                Skala 1–5 per kelompok pernyataan reflektif untuk memetakan gaya
                belajar dan kebiasaan kognitifmu secara objektif.
              </p>
            </div>

            <TalentScalePreview />
          </Card>

          {/* Tahap 02: Tes Minat */}
          <Card className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm ring-0 transition-all duration-300 hover:border-[#0055CC]/30 hover:shadow-md md:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    badgeVariants({ variant: 'default' }),
                    'h-auto rounded-full bg-[#0055CC] px-3.5 py-1 text-xs font-semibold text-white'
                  )}
                >
                  Tahap 02
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Spontan &amp; Bebas
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold text-[#0A1931]">
                Tes Minat
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
                Cepat dan spontan! Pilih &ldquo;Suka (S)&rdquo; atau
                &ldquo;Tidak Suka (TS)&rdquo; pada berbagai aktivitas praktis,
                kemampuan, dan profesi masa depan.
              </p>
            </div>

            <InterestTogglePreview />
          </Card>

          {/* Langkah Akhir: Hasil Analisis & Rekomendasi */}
          <Card className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm ring-0 transition-all duration-300 hover:border-[#0055CC]/30 hover:shadow-md md:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    badgeVariants({ variant: 'secondary' }),
                    'h-auto rounded-full bg-[#EBF3FF] px-3.5 py-1 text-xs font-semibold text-[#0055CC]'
                  )}
                >
                  Hasil Instan
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Otomatis setelah Tahap 2
                </span>
              </div>

              <h3 className="mt-5 text-xl font-bold text-[#0A1931]">
                Hasil Analisis &amp; Rekomendasi Jurusan
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
                Begitu Tahap 2 selesai, sistem langsung mengolah skor bakat dan
                minat RIASEC-mu untuk merekomendasikan jurusan kuliah yang
                paling sesuai.
              </p>
            </div>

            <div className="mt-auto rounded-2xl border border-slate-200/70 bg-[#FAFAFC] p-4 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#EBF3FF] text-[#0055CC]">
                <Sparkles className="size-5" aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-xs font-bold text-[#0A1931]">
                Memproses Peta Bakat &amp; Minat
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Kompilasi Skor Bakat + Minat RIASEC &bull; Rekomendasi Jurusan
              </p>
              <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EBF3FF]">
                <div className="h-full w-11/12 rounded-full bg-[#0055CC]" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

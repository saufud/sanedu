import { Award, Cloud, Cpu, FileCheck2, LayoutGrid, Zap } from 'lucide-react';
import { badgeVariants } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function FeaturesSection() {
  return (
    <section
      id="keunggulan"
      className="scroll-mt-16 bg-[#FAFAFC] py-16 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span
            className={cn(
              badgeVariants({ variant: 'outline' }),
              'h-auto rounded-full border-[#0055CC]/20 bg-[#EBF3FF] px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#0055CC] uppercase'
            )}
          >
            Keunggulan Kami
          </span>

          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0A1931] sm:text-3xl">
            Kenapa Ratusan Siswa Memilih Sanedu?
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            Platform terpadu pemetaan masa depan yang akurat, cepat, dan
            terpercaya.
          </p>
        </div>

        {/* Asymmetric 3-Card Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          {/* Card 1: Featured Blue Gradient Card */}
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0055CC] via-[#0044AA] to-[#0A1931] p-7 text-white shadow-xl shadow-blue-900/15 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-900/20 sm:p-8 md:col-span-2 lg:col-span-6">
            <div>
              <div className="flex size-11 items-center justify-center rounded-xl border border-white/20 bg-white/15 backdrop-blur-sm">
                <Cpu className="size-5 text-white" />
              </div>

              <p className="mt-6 text-[11px] font-semibold tracking-wider text-blue-100/90 uppercase">
                Algoritma Holland Code Modern
              </p>

              <h3 className="mt-2 text-xl leading-snug font-bold text-white sm:text-2xl">
                Penentuan Otomatis oleh AI Cerdas
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-blue-50/90">
                Algoritma cerdas yang memadukan teori psikologi Holland Code
                (RIASEC) dan profil bakat untuk menghasilkan rekomendasi jurusan
                kuliah yang sesuai dengan potensi dan minatmu. Hasil keluar
                seketika tanpa perlu menunggu berhari-hari.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/15 pt-5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 font-semibold text-white">
                <Zap className="size-3.5 fill-amber-300 text-amber-300" />
                0.8 Detik Komputasi
              </span>
              <span className="text-blue-100/90">
                Dipercaya siswa dari 34 provinsi
              </span>
            </div>
          </div>

          {/* Card 2: Interactive Anti-Bosan */}
          <Card className="flex h-full flex-col justify-between gap-0 rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xs ring-0 transition-all duration-300 hover:border-[#0055CC]/30 hover:shadow-md md:col-span-1 lg:col-span-3">
            <div>
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#EBF3FF] text-[#0055CC]">
                <LayoutGrid className="size-5" />
              </div>

              <h3 className="mt-6 text-lg leading-snug font-bold text-[#0A1931]">
                Tampilan Interaktif Anti-Bosan
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Soal disajikan bertahap per kelompok kecil dengan autosave
                otomatis ke cloud. Kerjakan kapan pun tanpa takut progres
                hilang.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs font-semibold text-[#0055CC]">
              <Cloud className="size-4 shrink-0" />
              <span>Autosave cloud real-time</span>
            </div>
          </Card>

          {/* Card 3: Interactive Report & Consultation */}
          <Card className="flex h-full flex-col justify-between gap-0 rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xs ring-0 transition-all duration-300 hover:border-[#0055CC]/30 hover:shadow-md md:col-span-1 lg:col-span-3">
            <div>
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#EBF3FF] text-[#0055CC]">
                <Award className="size-5" />
              </div>

              <h3 className="mt-6 text-lg leading-snug font-bold text-[#0A1931]">
                Laporan Interaktif &amp; Konsultasi 1-on-1
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Akses rapor analisis komprehensif langsung di dashboard atau
                jadwalkan sesi bimbingan tatap muka online bersama konsultan
                pendidikan berlisensi Sanedu.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs font-semibold text-[#0055CC]">
              <FileCheck2 className="size-4 shrink-0" />
              <span>Rapor digital &amp; diskusi</span>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

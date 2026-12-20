import Link from 'next/link';
import { ArrowRight, Rocket, ShieldCheck } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function CtaBannerSection() {
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0055CC] via-[#0044AA] to-[#0A1931] px-6 py-14 text-center text-white shadow-2xl shadow-blue-900/20 sm:px-12 sm:py-16">
          {/* Subtle dot-grid overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff_1.15px,transparent_1.15px)] [background-size:22px_22px] opacity-10"
          />
          {/* Soft radial blue glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-[#0070F3]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full bg-[#0070F3]/30 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              <Rocket className="size-3.5" />
              #MasaDepanmuDimulaiDariSini
            </span>

            <h2 className="mt-5 text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
              Siap Temukan Jurusan Impianmu Hari Ini?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-blue-100/90 sm:text-base">
              Mulai tes sekarang secara gratis tanpa perlu kartu kredit. Kenali
              potensimu sebelum menentukan pilihan SNBP, SNBT, atau Ujian
              Mandiri.
            </p>

            <div className="mt-8 flex justify-center">
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: 'lg' }),
                  'group h-12 rounded-xl bg-white px-7 text-sm font-semibold text-[#0055CC] shadow-lg shadow-blue-950/20 transition-all duration-200 hover:scale-[1.02] hover:bg-[#EBF3FF] hover:text-[#003F99]'
                )}
              >
                <span>Daftar &amp; Mulai Tes Gratis</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <p className="mt-5 inline-flex items-center justify-center gap-1.5 text-xs text-blue-100/80">
              <ShieldCheck className="size-3.5 shrink-0 text-blue-200" />
              <span>
                Gratis 100% • Hasil langsung keluar • Tanpa syarat rumit
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

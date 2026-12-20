import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Mail } from 'lucide-react';

const PLATFORM_LINKS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Alur Tes', href: '#alur-tes' },
  { label: 'Keunggulan', href: '#keunggulan' },
  { label: 'Contoh Hasil', href: '#contoh-hasil' },
];

const INFO_LINKS = [
  { label: 'Panduan Asesmen', href: '#alur-tes' },
  // TODO: Ganti href placeholder berikut ke halaman statis resmi saat tersedia
  { label: 'Kebijakan Privasi Siswa', href: '#beranda' },
  { label: 'Pusat Bantuan', href: '#keunggulan' },
  { label: 'Syarat & Ketentuan', href: '#beranda' },
];

function InstagramIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: 'Instagram Sanedu',
    href: 'https://www.instagram.com/saneedu/',
    icon: InstagramIcon,
    external: true,
  },
  {
    label: 'LinkedIn Sanedu',
    href: 'https://www.linkedin.com/company/sanedu/',
    icon: LinkedInIcon,
    external: true,
  },
  {
    label: 'Email Sanedu',
    href: 'mailto:halo@sanedu.id',
    icon: Mail,
    external: false,
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 bg-[#FAFAFC] pt-14 pb-8 md:pt-16 md:pb-10">
      {/* Subtle dot-grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-40"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 lg:grid-cols-5 lg:gap-8">
          {/* Column 1: Brand, description & social links */}
          <div className="sm:col-span-3 lg:col-span-2">
            <Link
              href="#beranda"
              className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0055CC]"
            >
              <Image
                src="/images/saneedu.png"
                alt="Logo Sanedu"
                width={36}
                height={36}
                className="size-9 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
              />
              <span className="text-xl font-bold tracking-tight text-[#0A1931]">
                Sanedu
              </span>
              <span className="inline-flex items-center rounded-full border border-[#0055CC]/15 bg-[#EBF3FF] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#0055CC]">
                AI-Edu
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#64748B]">
              Bimbingan Belajar &amp; Platform Asesmen Minat Bakat Siswa SMA/SMK
              Terdepan di Indonesia.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    {...(item.external
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-all hover:border-[#0055CC] hover:bg-[#EBF3FF] hover:text-[#0055CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 2: Platform */}
          <div>
            <h3 className="text-sm font-semibold text-[#0A1931]">Platform</h3>
            <nav aria-label="Navigasi platform" className="mt-4">
              <ul className="space-y-2.5">
                {PLATFORM_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#64748B] transition-colors hover:text-[#0055CC]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 3: Informasi */}
          <div>
            <h3 className="text-sm font-semibold text-[#0A1931]">Informasi</h3>
            <nav aria-label="Navigasi informasi" className="mt-4">
              <ul className="space-y-2.5">
                {INFO_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#64748B] transition-colors hover:text-[#0055CC]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 4: Quick Start Mini Card */}
          <div>
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs transition-all duration-200 hover:border-[#0055CC]/30 hover:shadow-sm">
              <h3 className="text-sm font-semibold text-[#0A1931]">
                Mulai Sekarang
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                Siap memetakan jurusan kuliah impianmu bersama AI?
              </p>
              <Link
                href="/register"
                className="group mt-3.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0055CC] transition-colors hover:text-[#003F99]"
              >
                <span>Mulai Tes Gratis</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-200/80 pt-6 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">
            © 2026 Sanedu Indonesia.
          </p>

        </div>
      </div>
    </footer>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const FOOTER_LINKS = [
  { id: 'panduan', label: 'Panduan Asesmen', href: '#panduan-asesmen' },
  {
    id: 'privasi',
    label: 'Kebijakan Privasi Siswa',
    href: '#kebijakan-privasi',
  },
  { id: 'bantuan', label: 'Pusat Bantuan', href: '#pusat-bantuan' },
];

export default function DashboardFooter({
  dashboardHref = '/siswa/dashboard',
  onInfoLinkClick,
  containerClassName = 'max-w-6xl',
  className,
}) {
  return (
    <footer
      className={cn(
        'relative z-10 mt-12 border-t border-slate-200/80 py-6',
        className
      )}
    >
      <div
        className={cn(
          'mx-auto flex flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8',
          containerClassName
        )}
      >
        {/* Kiri: Logo kecil + Sanedu + Copyright */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={dashboardHref}
            className="inline-flex items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
          >
            <Image
              src="/images/saneedu.png"
              alt="Logo Sanedu"
              width={24}
              height={24}
              className="size-6 shrink-0 object-contain"
            />
            <span className="text-sm font-bold tracking-tight text-[#0A1931]">
              Sanedu
            </span>
          </Link>
          <span className="text-slate-300" aria-hidden="true">
            •
          </span>
          <p className="text-sm text-[#64748B]">© 2026 Sanedu Indonesia.</p>
        </div>

        {/* Kanan: Link Teks */}
        <nav aria-label="Tautan bantuan dashboard">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={(e) => {
                    if (onInfoLinkClick) {
                      onInfoLinkClick(e, item.id);
                    }
                  }}
                  className="text-sm text-[#64748B] transition-colors hover:text-[#0055CC]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

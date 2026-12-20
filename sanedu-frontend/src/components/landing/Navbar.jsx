'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Alur Tes', href: '#alur-tes' },
  { label: 'Keunggulan', href: '#keunggulan' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#beranda');

  const handleNavClick = (href) => {
    setActiveHref(href);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="#beranda"
          onClick={() => handleNavClick('#beranda')}
          className="group inline-flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0055CC] sm:gap-2.5"
        >
          <Image
            src="/images/saneedu.png"
            alt="Logo Sanedu"
            width={36}
            height={36}
            loading="eager"
            className="size-8 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 sm:size-9"
          />
          <span className="text-lg font-bold tracking-tight text-[#0A1931] sm:text-xl">
            Sanedu
          </span>
          <span className="inline-flex items-center rounded-full border border-[#0055CC]/15 bg-[#EBF3FF] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#0055CC] sm:px-2.5 sm:text-[11px]">
            AI-Edu
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center md:flex md:gap-5 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setActiveHref(item.href)}
                className={cn(
                  'text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'font-semibold text-[#0055CC]'
                    : 'text-[#64748B] hover:text-[#0A1931]'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1.5 md:flex lg:gap-2">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: 'ghost' }),
              'h-9 rounded-full text-sm font-semibold text-[#0A1931] transition-colors hover:bg-[#EBF3FF]/70 hover:text-[#0055CC] md:px-3.5 lg:px-4'
            )}
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-9 rounded-full border-[#0055CC]/30 bg-white text-sm font-semibold text-[#0055CC] shadow-2xs transition-all hover:border-[#0055CC] hover:bg-[#EBF3FF] hover:text-[#003F99] md:px-4 lg:px-5'
            )}
          >
            Mulai Tes
          </Link>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="text-[#0A1931] hover:bg-[#EBF3FF]/70 hover:text-[#0055CC] md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </Button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200/70 bg-white px-4 pt-3 pb-5 shadow-lg md:hidden">
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  className={cn(
                    'rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#EBF3FF] font-semibold text-[#0055CC]'
                      : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0A1931]'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                'h-10 rounded-full text-sm font-semibold text-[#0A1931] hover:bg-[#EBF3FF]/70 hover:text-[#0055CC]'
              )}
            >
              Masuk
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 rounded-full border-[#0055CC]/35 bg-white text-sm font-semibold text-[#0055CC] hover:border-[#0055CC] hover:bg-[#EBF3FF] hover:text-[#003F99]'
              )}
            >
              Mulai Tes
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, LogOut, UserCog } from 'lucide-react';
import { getAvatarInitial, getFirstName } from '@/lib/studentProfile';
import { cn } from '@/lib/utils';

const DASHBOARD_TABS = [
  { id: 'beranda', label: 'Beranda Tes' },
  { id: 'riwayat', label: 'Riwayat Hasil' },
];

export default function DashboardNavbar({
  studentProfile,
  activeTab,
  onTabChange,
  onManageProfileClick,
  onLogoutClick,
  dashboardHref = '/siswa/dashboard',
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuContainerRef = useRef(null);
  const triggerButtonRef = useRef(null);

  const { name, email } = studentProfile;
  const displayName = getFirstName(name);
  const initial = getAvatarInitial(name);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        triggerButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleOpenProfileModal = () => {
    setIsMenuOpen(false);
    onManageProfileClick?.();
  };

  const handleTriggerLogout = () => {
    setIsMenuOpen(false);
    onLogoutClick?.();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Kiri: Logo + Brand + Subteks */}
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
            <span className="block text-lg leading-none font-bold tracking-tight text-[#0A1931]">
              Sanedu
            </span>
            <p className="mt-0.5 hidden text-[11px] leading-none font-medium text-[#64748B] sm:block">
              Portal Tes Minat Bakat Siswa
            </p>
          </div>
        </Link>

        {/* Tengah: Segmented Pill Navigation (Desktop) */}
        <nav
          aria-label="Navigasi dashboard siswa"
          className="hidden items-center rounded-full bg-slate-100/80 p-1 md:flex"
        >
          {DASHBOARD_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                  isActive
                    ? 'bg-[#0055CC] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#0A1931]'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Kanan: Interactive Profile Pill Trigger + Dropdown */}
        <div ref={menuContainerRef} className="relative">
          <button
            ref={triggerButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            aria-label={`Menu profil ${name}`}
            className={cn(
              'flex cursor-pointer items-center gap-2 rounded-full border bg-white py-1 pr-2.5 pl-1.5 shadow-2xs transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
              isMenuOpen
                ? 'border-[#0055CC]/40 ring-4 ring-[#0055CC]/10'
                : 'border-slate-200/80 hover:border-[#0055CC]/35 hover:bg-[#EBF3FF]/30'
            )}
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0055CC] text-xs font-bold text-white"
            >
              {initial}
            </span>

            <span className="max-w-[90px] truncate text-xs leading-tight font-semibold text-[#0A1931] sm:max-w-[120px]">
              Halo, {displayName}
            </span>

            <ChevronDown
              aria-hidden="true"
              className={cn(
                'size-3.5 shrink-0 text-[#64748B] transition-transform duration-150',
                isMenuOpen && 'rotate-180 text-[#0055CC]'
              )}
            />
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              aria-label="Menu akun siswa"
              className="absolute top-full right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-lg"
            >
              {/* Header Ringkas Dropdown */}
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate text-xs font-semibold text-[#0A1931]">
                  {name}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {email}
                </p>
              </div>

              {/* Menu Items */}
              <div className="mt-1 space-y-0.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleOpenProfileModal}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#0A1931] transition-colors hover:bg-[#EBF3FF] hover:text-[#0055CC] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0055CC]"
                >
                  <UserCog className="size-4 shrink-0" aria-hidden="true" />
                  <span>Kelola Profil</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleTriggerLogout}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-500"
                >
                  <LogOut className="size-4 shrink-0" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Segmented Pill Bar */}
      <div className="border-t border-slate-200/60 px-4 py-2 md:hidden">
        <nav
          aria-label="Navigasi dashboard seluler"
          className="grid grid-cols-2 rounded-full bg-slate-100/80 p-1"
        >
          {DASHBOARD_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                  isActive
                    ? 'bg-[#0055CC] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#0A1931]'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

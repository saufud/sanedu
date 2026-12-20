'use client';

import { Menu } from 'lucide-react';

const MODULE_TITLES = {
  sessions: 'Sesi & Hasil Tes',
  users: 'Kelola Pengguna',
};

export default function AdminTopHeader({
  activeModule,
  navigationOpen,
  onOpenNavigation,
}) {
  const title = MODULE_TITLES[activeModule] || MODULE_TITLES.sessions;

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Buka navigasi konsultan"
          aria-haspopup="dialog"
          aria-expanded={navigationOpen}
          aria-controls="admin-mobile-navigation"
          onClick={onOpenNavigation}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-[#0A1931] transition-colors hover:bg-slate-50 lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <h1 className="truncate text-lg leading-tight font-bold tracking-tight text-[#0A1931] md:text-xl">
          {title}
        </h1>
      </div>
    </header>
  );
}

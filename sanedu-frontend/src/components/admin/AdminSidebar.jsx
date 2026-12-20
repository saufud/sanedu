'use client';

import Image from 'next/image';
import { ClipboardCheck, LogOut, Users, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  getInitials,
  resolveConsultantDisplayName,
} from '@/lib/consultantFormatters';
import { cn } from '@/lib/utils';

const NAVIGATION_ITEMS = [
  {
    id: 'sessions',
    label: 'Sesi & Hasil Tes',
    icon: ClipboardCheck,
  },
  {
    id: 'users',
    label: 'Kelola Pengguna',
    icon: Users,
  },
];

export default function AdminSidebar({
  activeModule,
  onModuleChange,
  currentUser,
  onLogout,
  onClose,
}) {
  const displayName = resolveConsultantDisplayName(currentUser);
  const displayEmail = currentUser?.email || '-';
  const roleLabel = currentUser?.role || 'consultant';

  return (
    <div className="flex min-h-full flex-col justify-between bg-white">
      <div>
        {/* Brand Header */}
        <div className="flex h-[72px] items-center justify-between gap-2 border-b border-slate-200/80 px-5">
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/saneedu.png"
              alt="Logo Sanedu"
              width={34}
              height={34}
              className="shrink-0 object-contain"
              priority
            />
            <span className="text-lg font-extrabold tracking-tight text-[#0A1931]">
              Sanedu
            </span>
            <Badge className="h-5 rounded-md border border-[#0055CC]/15 bg-[#EBF3FF] px-2 text-[10px] font-bold text-[#0055CC]">
              Konsultan
            </Badge>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup menu navigasi"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav aria-label="Menu utama konsultan" className="space-y-1.5 px-4 pt-5">
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            Ruang Kerja
          </p>
          {NAVIGATION_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeModule === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onModuleChange(id);
                  if (onClose) onClose();
                }}
                className={cn(
                  'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 text-left text-sm transition-colors',
                  isActive
                    ? 'bg-[#EBF3FF] font-semibold text-[#0055CC]'
                    : 'font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0A1931]'
                )}
              >
                <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Logged-in Account (GET /auth/me) & Logout */}
      <div className="mt-8 border-t border-slate-200/80 p-4">
        <div className="mb-3 rounded-xl border border-slate-200/70 bg-[#FAFAFC] p-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-[#0A1931] text-xs font-bold text-white"
            >
              {getInitials(displayName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#0A1931]">
                {displayName}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                {displayEmail}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2">
            <span className="text-[11px] font-medium text-[#64748B]">Peran</span>
            <span className="rounded-md bg-[#0A1931] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
              {roleLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[#64748B] transition-colors hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut aria-hidden="true" className="size-4 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}

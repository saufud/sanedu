'use client';

import { useEffect, useState } from 'react';
import { Lock, Mail, ShieldCheck, User, X } from 'lucide-react';
import { getAvatarInitial } from '@/lib/studentProfile';
import { cn } from '@/lib/utils';

export default function ProfileAccountModal({ studentProfile, onClose }) {
  const [activeTab, setActiveTab] = useState('profile');
  const previewName = studentProfile.name || 'Siswa Sanedu';
  const previewInitial = getAvatarInitial(previewName);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      aria-describedby="profile-modal-description"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1931]/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl md:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4">
          <h2
            id="profile-modal-title"
            className="text-xl font-bold text-[#0A1931]"
          >
            Pengaturan Profil Siswa
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan profil"
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p
          id="profile-modal-description"
          className="mt-1 text-sm leading-relaxed text-[#64748B]"
        >
          Nama dan email ditampilkan dari akunmu.
        </p>

        {/* Tab Switcher Ringkas */}
        <div
          role="tablist"
          aria-label="Kategori pengaturan akun"
          className="my-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            id="tab-data-siswa"
            aria-selected={activeTab === 'profile'}
            aria-controls="panel-data-siswa"
            onClick={() => setActiveTab('profile')}
            className={cn(
              'cursor-pointer rounded-lg px-3 py-2 text-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0055CC]',
              activeTab === 'profile'
                ? 'bg-white font-semibold text-[#0A1931] shadow-sm'
                : 'font-medium text-[#64748B] hover:text-[#0A1931]'
            )}
          >
            Data Siswa
          </button>

          <button
            type="button"
            role="tab"
            id="tab-keamanan-akun"
            aria-selected={activeTab === 'security'}
            aria-controls="panel-keamanan-akun"
            onClick={() => setActiveTab('security')}
            className={cn(
              'cursor-pointer rounded-lg px-3 py-2 text-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0055CC]',
              activeTab === 'security'
                ? 'bg-white font-semibold text-[#0A1931] shadow-sm'
                : 'font-medium text-[#64748B] hover:text-[#0A1931]'
            )}
          >
            Keamanan Akun
          </button>
        </div>

        {/* Tab 1: Data Siswa */}
        {activeTab === 'profile' ? (
          <div
            id="panel-data-siswa"
            role="tabpanel"
            aria-labelledby="tab-data-siswa"
          >
            {/* Avatar Inisial + Info Badge */}
            <div className="mb-5 flex items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-[#FAFAFC] p-3.5">
              <div
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#0055CC] text-lg font-bold text-white shadow-xs"
              >
                {previewInitial}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#0A1931]">
                  {previewName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0055CC]/15 bg-[#EBF3FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0055CC]">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-500"
                    />
                    Akun Siswa Aktif
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {/* 1. Nama Lengkap */}
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-full-name"
                  className="block text-[13px] font-semibold text-[#0A1931]"
                >
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#64748B]"
                  />
                  <input
                    id="profile-full-name"
                    name="fullName"
                    type="text"
                    value={studentProfile.name}
                    readOnly
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-9 text-sm text-[#64748B]"
                  />
                </div>
              </div>

              {/* 2. Email Siswa */}
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-email"
                  className="block text-[13px] font-semibold text-[#0A1931]"
                >
                  Email Siswa
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="profile-email"
                    name="email"
                    type="email"
                    value={studentProfile.email}
                    readOnly
                    aria-describedby="profile-email-hint"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-9 text-sm text-[#64748B] focus-visible:outline-2 focus-visible:outline-[#0055CC]"
                  />
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-slate-400"
                  />
                </div>
                <p id="profile-email-hint" className="text-xs text-[#64748B]">
                  Email digunakan untuk masuk dan tidak dapat diubah
                </p>
              </div>
            </div>

          </div>
        ) : (
          /* Tab 2: Keamanan Akun (Ganti Kata Sandi) */
          <div
            id="panel-keamanan-akun"
            role="tabpanel"
            aria-labelledby="tab-keamanan-akun"
          >
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#0055CC]/15 bg-[#EBF3FF]/60 p-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0055CC] shadow-2xs">
                <ShieldCheck className="size-4.5" aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed text-[#0A1931]">
                Perubahan kata sandi mandiri belum tersedia. Hubungi konsultan untuk bantuan akun.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

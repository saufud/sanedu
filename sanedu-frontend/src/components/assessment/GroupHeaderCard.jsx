'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  PAGES_PER_GROUP,
  QUESTIONS_PER_GROUP,
  TALENT_SCALE_OPTIONS,
  TOTAL_TALENT_GROUPS,
} from '@/data/talentQuestions';
import { cn } from '@/lib/utils';

export default function GroupHeaderCard({
  groupNumber,
  pageInGroup,
  groupAnsweredCount,
}) {
  const [isMobileGuideOpen, setIsMobileGuideOpen] = useState(false);
  const isGroupComplete = groupAnsweredCount === QUESTIONS_PER_GROUP;

  return (
    <section
      aria-label={`Informasi Kelompok Pernyataan ${groupNumber}`}
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs md:p-5"
    >
      {/* Baris Atas: Badge Kelompok + Halaman + Counter Terjawab */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="inline-flex items-center rounded-full bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
          Kelompok Pernyataan {groupNumber} (dari {TOTAL_TALENT_GROUPS})
        </span>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B] sm:text-[13px]">
          <span>
            Halaman {pageInGroup} dari {PAGES_PER_GROUP}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            •
          </span>
          <span
            className={cn(
              'font-semibold tabular-nums',
              isGroupComplete ? 'text-emerald-700' : 'text-[#0A1931]'
            )}
          >
            {groupAnsweredCount} dari {QUESTIONS_PER_GROUP} terjawab
          </span>
        </div>
      </div>

      {/* Panduan Skala 1-5 (Collapsible di mobile, selalu tampil rapi di tablet/desktop) */}
      <div className="mt-3.5 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => setIsMobileGuideOpen((prev) => !prev)}
          aria-expanded={isMobileGuideOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-xs md:hidden"
        >
          <span className="truncate text-[#64748B]">
            <strong className="font-semibold text-[#0A1931]">
              Panduan Skala 1–5
            </strong>{' '}
            <span className="text-slate-400">•</span> 1: STS – 5: SS
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0055CC]">
            <span>{isMobileGuideOpen ? 'Tutup' : 'Lihat'}</span>
            {isMobileGuideOpen ? (
              <ChevronUp className="size-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-3.5" aria-hidden="true" />
            )}
          </span>
        </button>

        <div
          className={cn(
            'flex-wrap items-center gap-1.5 md:flex',
            isMobileGuideOpen ? 'mt-2.5 flex' : 'hidden'
          )}
        >
          {TALENT_SCALE_OPTIONS.map((option) => (
            <span
              key={option.value}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/70 bg-[#FAFAFC] px-2.5 py-1 text-[11px] font-medium text-[#64748B] sm:text-xs"
            >
              <span className="font-bold text-[#0055CC]">{option.value}:</span>
              <span>{option.label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

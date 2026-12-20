'use client';

import { useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const LIKERT_SCALE = [1, 2, 3, 4, 5];

export function TalentScalePreview() {
  const [selectedScore, setSelectedScore] = useState(4);

  return (
    <div className="mt-auto rounded-2xl border border-slate-200/70 bg-[#FAFAFC] p-4">
      <p className="text-center text-xs leading-relaxed font-medium text-[#0A1931]/85">
        &ldquo;Saya mudah memahami pola angka atau logika visual&rdquo;
      </p>

      <div
        role="group"
        aria-label="Contoh skala penilaian bakat 1 sampai 5"
        className="mt-3.5 flex items-center justify-center gap-2"
      >
        {LIKERT_SCALE.map((score) => {
          const isSelected = selectedScore === score;
          return (
            <Button
              key={score}
              type="button"
              variant="outline"
              size="icon-lg"
              aria-pressed={isSelected}
              onClick={() => setSelectedScore(score)}
              className={cn(
                'size-9 rounded-xl text-xs font-bold transition-all',
                isSelected
                  ? 'border-[#0055CC] bg-[#0055CC] text-white shadow-md shadow-blue-600/25 hover:border-[#003F99] hover:bg-[#003F99] hover:text-white'
                  : 'border-slate-200/90 bg-white text-[#64748B] hover:border-[#0055CC]/40 hover:bg-[#EBF3FF]/60 hover:text-[#0A1931]'
              )}
            >
              {score}
            </Button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between px-1 text-[10px]">
        <span className="text-[#64748B]/80">Tidak Sesuai</span>
        <span className="font-semibold text-[#0055CC]">Sangat Sesuai</span>
      </div>
    </div>
  );
}

export function InterestTogglePreview() {
  const [selectedOption, setSelectedOption] = useState('suka');

  return (
    <div className="mt-auto rounded-2xl border border-slate-200/70 bg-[#FAFAFC] p-4">
      <p className="text-center text-xs leading-relaxed font-medium text-[#0A1931]/85">
        &ldquo;Merancang konsep aplikasi atau game&rdquo;
      </p>

      <div
        role="group"
        aria-label="Contoh pilihan minat Suka atau Tidak Suka"
        className="mt-3.5 grid grid-cols-2 gap-2"
      >
        <Button
          type="button"
          variant="outline"
          aria-pressed={selectedOption === 'suka'}
          onClick={() => setSelectedOption('suka')}
          className={cn(
            'h-9 rounded-xl text-xs font-semibold transition-all',
            selectedOption === 'suka'
              ? 'border-[#0055CC] bg-[#0055CC] text-white shadow-md shadow-blue-600/25 hover:border-[#003F99] hover:bg-[#003F99] hover:text-white'
              : 'border-slate-200/90 bg-white text-[#64748B] hover:border-[#0055CC]/30 hover:bg-[#EBF3FF]/50 hover:text-[#0A1931]'
          )}
        >
          <ThumbsUp className="size-3.5" />
          SUKA (S)
        </Button>

        <Button
          type="button"
          variant="outline"
          aria-pressed={selectedOption === 'tidak_suka'}
          onClick={() => setSelectedOption('tidak_suka')}
          className={cn(
            'h-9 rounded-xl text-xs font-semibold transition-all',
            selectedOption === 'tidak_suka'
              ? 'border-[#0055CC] bg-[#0055CC] text-white shadow-md shadow-blue-600/25 hover:border-[#003F99] hover:bg-[#003F99] hover:text-white'
              : 'border-slate-200/90 bg-white text-[#64748B] hover:border-[#0055CC]/30 hover:bg-[#EBF3FF]/50 hover:text-[#0A1931]'
          )}
        >
          <ThumbsDown className="size-3.5" />
          Tidak Suka
        </Button>
      </div>

      <p className="mt-2.5 text-center text-[10px] text-[#64748B]/80">
        Respon cepat membantu akurasi pemetaan minat
      </p>
    </div>
  );
}

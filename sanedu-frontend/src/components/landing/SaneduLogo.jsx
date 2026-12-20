import { GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SaneduLogo({ showBadge = false, size = 'default' }) {
  const iconBoxSize = size === 'sm' ? 'size-8 rounded-lg' : 'size-9 rounded-xl';
  const iconSize = size === 'sm' ? 'size-4' : 'size-5';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={cn(
          'inline-flex items-center justify-center bg-gradient-to-br from-[#16aff3] to-[#0886c9] text-white shadow-sm shadow-sky-500/25',
          iconBoxSize
        )}
      >
        <GraduationCap className={iconSize} />
      </span>
      <span className={cn('font-bold tracking-tight text-slate-900', textSize)}>
        Sanedu
      </span>
      {showBadge && (
        <span className="inline-flex items-center rounded-full border border-sky-200/80 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#0284c7]">
          AI-Edu
        </span>
      )}
    </span>
  );
}

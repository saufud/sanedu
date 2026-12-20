import {
  ADMIN_ASSESSMENT_STATUS,
  ADMIN_STATUS_LABELS,
} from '@/lib/adminStudentResults';
import { cn } from '@/lib/utils';

const badgeClasses = {
  [ADMIN_ASSESSMENT_STATUS.COMPLETED]:
    'border-emerald-200/60 bg-emerald-50 text-emerald-700',
  [ADMIN_ASSESSMENT_STATUS.IN_PROGRESS]:
    'border-amber-200/60 bg-amber-50 text-amber-700',
  [ADMIN_ASSESSMENT_STATUS.NOT_STARTED]:
    'border-transparent bg-slate-100 text-slate-600',
};

export default function AssessmentStatusBadge({ status }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
        badgeClasses[status]
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current opacity-75"
      />
      {ADMIN_STATUS_LABELS[status]}
    </span>
  );
}

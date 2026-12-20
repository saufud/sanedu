import {
  ClipboardList,
  Clock,
  Compass,
  Copy,
  ListChecks,
  Mail,
  Sparkles,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { INTEREST_PARTS } from '@/data/interestQuestions';
import { TOTAL_TALENT_QUESTIONS } from '@/data/talentQuestions';
import {
  ADMIN_ASSESSMENT_STATUS,
  formatStudentSummary,
  getRiasecRecap,
  getTalentRecap,
  getTopRiasecScores,
} from '@/lib/adminStudentResults';
import { cn } from '@/lib/utils';
import AdminDrawer from './AdminDrawer';
import AssessmentStatusBadge from './AssessmentStatusBadge';

const toasterId = 'admin-student-drawer';
const copyToastId = 'admin-student-copy';

function SectionHeading({ id, icon: Icon, title, subtitle }) {
  return (
    <div className="mb-3.5 flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#EBF3FF] text-[#0055CC]">
        <Icon aria-hidden="true" className="size-[18px]" />
      </span>
      <div>
        <h3 id={id} className="text-sm font-bold sm:text-base">
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
      </div>
    </div>
  );
}

function TalentRecap({ scores }) {
  const recap = getTalentRecap(scores);

  return (
    <section aria-labelledby="admin-talent-title">
      <SectionHeading
        id="admin-talent-title"
        icon={ListChecks}
        title="Rekap Skor Tes Bakat"
        subtitle={`Tahap 1 • ${TOTAL_TALENT_QUESTIONS} pernyataan`}
      />
      <div className="overflow-hidden rounded-xl border border-slate-200/80">
        <dl className="grid grid-cols-3 divide-x divide-slate-200/80">
          {scores.map((score, index) => (
            <div key={index} className="px-2.5 py-3.5 sm:px-4">
              <dt className="text-xs font-medium text-[#64748B]">
                Kelompok {index + 1}
              </dt>
              <dd className="mt-1 text-lg font-bold tabular-nums">
                {score}
                <span className="text-xs font-medium text-[#64748B]">
                  {' '}
                  / {recap.maxPerGroup}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <dl className="flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-200/80 bg-slate-50 px-2.5 py-3 text-xs sm:px-4">
          <div className="flex gap-1.5">
            <dt className="text-[#64748B]">Skor total</dt>
            <dd className="font-bold tabular-nums">
              {recap.total} / {recap.maxTotal}
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-[#64748B]">Rata-rata skala</dt>
            <dd className="font-bold tabular-nums">
              {recap.average} / {recap.scaleMax}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function RiasecRecap({ scores }) {
  const recap = getRiasecRecap(scores);
  const topScores = getTopRiasecScores(recap);

  return (
    <section aria-labelledby="admin-riasec-title">
      <SectionHeading
        id="admin-riasec-title"
        icon={Compass}
        title="Skor Minat RIASEC"
        subtitle={`Tahap 2 • ${recap.reduce((sum, score) => sum + score.max, 0)} pernyataan`}
      />
      <div
        role="region"
        aria-labelledby="admin-riasec-title"
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-slate-200/80 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0055CC]"
      >
        <table className="w-full min-w-[530px] text-left text-xs">
          <thead className="border-b border-slate-200/80 bg-slate-50 text-[#64748B]">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Dimensi
              </th>
              {INTEREST_PARTS.map(({ part, roman, partTitle }) => (
                <th
                  key={part}
                  scope="col"
                  className="px-2 py-2.5 text-center font-semibold whitespace-nowrap"
                >
                  Bagian {roman}
                  <span className="block font-medium">{partTitle}</span>
                </th>
              ))}
              <th scope="col" className="px-2 py-2.5 text-center font-semibold">
                Total Skor
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Persentase
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recap.map(({ code, label, parts, total, max, percentage }) => (
              <tr
                key={code}
                className={cn(
                  topScores.some((score) => score.code === code) &&
                    'bg-[#EBF3FF]/60'
                )}
              >
                <th
                  scope="row"
                  className="px-3 py-3 font-semibold whitespace-nowrap"
                >
                  {label} <span className="text-[#64748B]">({code})</span>
                </th>
                {parts.map(({ score, max: partMax }, index) => (
                  <td
                    key={INTEREST_PARTS[index].part}
                    className="px-2 py-3 text-center whitespace-nowrap text-[#64748B] tabular-nums"
                  >
                    {score} / {partMax}
                  </td>
                ))}
                <td className="px-2 py-3 text-center font-semibold whitespace-nowrap tabular-nums">
                  {total} / {max}
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-200"
                    >
                      <span
                        className="block h-full rounded-full bg-[#0055CC]"
                        style={{ width: `${percentage}%` }}
                      />
                    </span>
                    <span className="font-bold text-[#0055CC] tabular-nums">
                      {percentage}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Recommendations({ recommendations }) {
  return (
    <section aria-labelledby="admin-recommendations-title">
      <SectionHeading
        id="admin-recommendations-title"
        icon={Sparkles}
        title="Rekomendasi Jurusan"
        subtitle="Dihasilkan oleh AI Sanedu"
      />
      <ol className="space-y-2.5">
        {recommendations.map(({ title, match, reason }, index) => (
          <li
            key={title}
            className="flex items-start gap-3 rounded-xl border border-slate-200/80 p-3.5"
          >
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold',
                index === 0
                  ? 'bg-[#0055CC] text-white'
                  : 'bg-[#EBF3FF] text-[#0055CC]'
              )}
            >
              #{index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h4 className="text-sm font-bold">{title}</h4>
                <span className="rounded-full bg-[#EBF3FF] px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#0055CC]">
                  {match}% Cocok
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                {reason}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function AssessmentProgress({ status }) {
  const started = status === ADMIN_ASSESSMENT_STATUS.IN_PROGRESS;
  const Icon = started ? Clock : ClipboardList;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-4">
      <span
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-lg',
          started
            ? 'bg-amber-100 text-amber-700'
            : 'bg-slate-200/70 text-[#64748B]'
        )}
      >
        <Icon aria-hidden="true" className="size-[18px]" />
      </span>
      <div>
        <h3 className="text-sm font-bold">
          {started ? 'Tes bakat selesai' : 'Asesmen belum dimulai'}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
          {started
            ? 'Hasil tes minat RIASEC dan rekomendasi jurusan akan tersedia setelah tahap berikutnya selesai.'
            : 'Siswa belum mengerjakan tes bakat. Skor dan rekomendasi jurusan belum tersedia.'}
        </p>
      </div>
    </div>
  );
}

export default function AdminStudentDrawer({ student, open, onClose }) {
  const completed = student?.status === ADMIN_ASSESSMENT_STATUS.COMPLETED;

  function closeDetail() {
    toast.dismiss(copyToastId);
    onClose();
  }

  async function copySummary() {
    const options = { id: copyToastId, toasterId, duration: 2400 };

    try {
      await navigator.clipboard.writeText(formatStudentSummary(student));
      toast.success('Ringkasan hasil disalin', options);
    } catch {
      toast.error('Ringkasan hasil gagal disalin', options);
    }
  }

  return (
    <AdminDrawer
      open={open}
      onClose={closeDetail}
      aria-labelledby="admin-student-detail-title"
      className="max-w-2xl"
    >
      {student && (
        <div className="flex min-h-full flex-col">
          <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 p-4 backdrop-blur-md sm:p-6">
            <div className="min-w-0">
              <h2
                id="admin-student-detail-title"
                className="text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                {student.name}
              </h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                <Mail aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="break-all">{student.email}</span>
              </p>
              <div className="mt-3">
                <AssessmentStatusBadge status={student.status} />
              </div>
            </div>
            <button
              type="button"
              aria-label="Tutup detail siswa"
              onClick={closeDetail}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-slate-200 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931]"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </header>

          <div className="flex-1 space-y-6 p-4 sm:p-6">
            {!completed && <AssessmentProgress status={student.status} />}
            {student.talentScores && (
              <TalentRecap scores={student.talentScores} />
            )}
            {completed && (
              <>
                <RiasecRecap scores={student.riasecScores} />
                <Recommendations recommendations={student.recommendations} />
              </>
            )}
          </div>

          <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
            {completed && (
              <button
                type="button"
                onClick={copySummary}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold transition-colors hover:border-[#0055CC] hover:text-[#0055CC] sm:text-sm"
              >
                <Copy aria-hidden="true" className="size-4" />
                Salin Ringkasan Hasil
              </button>
            )}
            <button
              type="button"
              onClick={closeDetail}
              className="min-h-10 cursor-pointer rounded-lg bg-[#0055CC] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#003F99] sm:px-4 sm:text-sm"
            >
              Tutup Detail
            </button>
          </footer>
        </div>
      )}
      <Toaster
        id={toasterId}
        theme="light"
        position="bottom-right"
        richColors
        offset={80}
        mobileOffset={76}
      />
    </AdminDrawer>
  );
}

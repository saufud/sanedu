import { INTEREST_PARTS, RIASEC_CATEGORIES } from '@/data/interestQuestions';
import {
  QUESTIONS_PER_GROUP,
  TALENT_SCALE_OPTIONS,
} from '@/data/talentQuestions';

export const ADMIN_ASSESSMENT_STATUS = {
  COMPLETED: 'completed',
  IN_PROGRESS: 'in_progress',
  NOT_STARTED: 'not_started',
};

export const ADMIN_STATUS_LABELS = {
  [ADMIN_ASSESSMENT_STATUS.COMPLETED]: 'Selesai',
  [ADMIN_ASSESSMENT_STATUS.IN_PROGRESS]: 'Tahap 1 Selesai',
  [ADMIN_ASSESSMENT_STATUS.NOT_STARTED]: 'Belum Mulai',
};

const scaleMax = TALENT_SCALE_OPTIONS.at(-1).value;
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});
const averageFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatAdminDate(date) {
  return dateFormatter.format(new Date(date));
}

export function getTalentRecap(scores) {
  const maxPerGroup = QUESTIONS_PER_GROUP * scaleMax;
  const total = scores.reduce((sum, score) => sum + score, 0);

  return {
    maxPerGroup,
    total,
    maxTotal: scores.length * maxPerGroup,
    average: averageFormatter.format(
      total / (scores.length * QUESTIONS_PER_GROUP)
    ),
    scaleMax,
  };
}

export function getRiasecRecap(scores) {
  return Object.entries(RIASEC_CATEGORIES).map(([code, label]) => {
    const parts = scores[code];
    const total = parts.reduce((sum, part) => sum + part.score, 0);
    const max = parts.reduce((sum, part) => sum + part.max, 0);

    return {
      code,
      label,
      parts,
      total,
      max,
      percentage: Math.round((total / max) * 100),
    };
  });
}

export function getTopRiasecScores(recap) {
  return [...recap]
    .sort((a, b) => b.total / b.max - a.total / a.max)
    .slice(0, 2);
}

export function formatStudentSummary(student) {
  const talent = getTalentRecap(student.talentScores);
  const riasec = getRiasecRecap(student.riasecScores);

  return [
    `Ringkasan Hasil Asesmen Sanedu — ${student.name}`,
    student.email,
    `Selesai pada ${formatAdminDate(student.completedAt)}`,
    '',
    'Tahap 1 — Skor Tes Bakat',
    ...student.talentScores.map(
      (score, index) => `Kelompok ${index + 1}: ${score}/${talent.maxPerGroup}`
    ),
    `Total: ${talent.total}/${talent.maxTotal} • Rata-rata skala: ${talent.average}/${talent.scaleMax}`,
    '',
    'Tahap 2 — Skor Minat RIASEC',
    ...riasec.map(({ code, label, parts, total, max, percentage }) => {
      const partScores = parts.map(
        (part, index) =>
          `${INTEREST_PARTS[index].partTitle} ${part.score}/${part.max}`
      );
      return `${label} (${code}): ${total}/${max} (${percentage}%) • ${partScores.join(', ')}`;
    }),
    '',
    'Rekomendasi Jurusan AI',
    ...student.recommendations.map(
      ({ title, match, reason }, index) =>
        `${index + 1}. ${title} (${match}% cocok) — ${reason}`
    ),
  ].join('\n');
}

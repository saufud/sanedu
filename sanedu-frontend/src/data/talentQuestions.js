export const QUESTIONS_PER_PAGE = 3;
export const QUESTIONS_PER_GROUP = 9;
export const PAGES_PER_GROUP = QUESTIONS_PER_GROUP / QUESTIONS_PER_PAGE;
export const TOTAL_TALENT_GROUPS = 3;

export const TALENT_SCALE_OPTIONS = [
  {
    value: 1,
    label: 'Sangat Tidak Setuju',
    shortLabel: 'STS',
  },
  {
    value: 2,
    label: 'Tidak Setuju',
    shortLabel: 'TS',
  },
  {
    value: 3,
    label: 'Kurang Setuju',
    shortLabel: 'KS',
  },
  {
    value: 4,
    label: 'Setuju',
    shortLabel: 'S',
  },
  {
    value: 5,
    label: 'Sangat Setuju',
    shortLabel: 'SS',
  },
];

export const TALENT_GROUPS = [
  {
    groupNumber: 1,
    title: 'Kelompok Pernyataan 1',
    questionRangeLabel: 'Soal 1–9',
  },
  {
    groupNumber: 2,
    title: 'Kelompok Pernyataan 2',
    questionRangeLabel: 'Soal 10–18',
  },
  {
    groupNumber: 3,
    title: 'Kelompok Pernyataan 3',
    questionRangeLabel: 'Soal 19–27',
  },
];

export const TOTAL_TALENT_QUESTIONS = QUESTIONS_PER_GROUP * TOTAL_TALENT_GROUPS;
export function getPageIndexForQuestionNumber(questionNumber) {
  return Math.floor((questionNumber - 1) / QUESTIONS_PER_PAGE);
}

export function getGroupNumberForPage(pageIndex) {
  return Math.floor(pageIndex / PAGES_PER_GROUP) + 1;
}

export function getPageNumberWithinGroup(pageIndex) {
  return (pageIndex % PAGES_PER_GROUP) + 1;
}

export function getScaleOptionLabel(value) {
  return (
    TALENT_SCALE_OPTIONS.find((option) => option.value === value)?.label || ''
  );
}

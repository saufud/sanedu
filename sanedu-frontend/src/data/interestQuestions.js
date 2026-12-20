export const INTEREST_QUESTIONS_PER_PAGE = 6;

export const INTEREST_PARTS = [
  {
    part: 1,
    roman: 'I',
    partTitle: 'Aktivitas',
    badgeLabel: 'Bagian I: Aktivitas',
    questionRangeLabel: 'Soal 28–91',
  },
  {
    part: 2,
    roman: 'II',
    partTitle: 'Kemampuan',
    badgeLabel: 'Bagian II: Kemampuan',
    questionRangeLabel: 'Soal 92–155',
  },
  {
    part: 3,
    roman: 'III',
    partTitle: 'Profesi',
    badgeLabel: 'Bagian III: Profesi',
    questionRangeLabel: 'Soal 156–237',
  },
];

export const INTEREST_CHOICE_OPTIONS = {
  DISLIKE: 'TS',
  LIKE: 'S',
};

export const RIASEC_CATEGORIES = {
  R: 'Realistic',
  I: 'Investigative',
  A: 'Artistic',
  S: 'Social',
  E: 'Enterprising',
  C: 'Conventional',
};

export function getInterestPartMeta(partNumber) {
  return (
    INTEREST_PARTS.find((item) => item.part === partNumber) || INTEREST_PARTS[0]
  );
}

/**
 * Mengelompokkan daftar soal menjadi halaman berisi maksimal `perPage` soal
 * tanpa mencampur Bagian I, II, dan III dalam satu halaman.
 */
export function buildInterestPages(
  questions,
  perPage = INTEREST_QUESTIONS_PER_PAGE
) {
  const pages = [];

  for (const partMeta of INTEREST_PARTS) {
    const partQuestions = questions.filter((q) => q.part === partMeta.part);
    const totalPagesInPart = Math.max(
      1,
      Math.ceil(partQuestions.length / perPage)
    );

    for (let i = 0; i < totalPagesInPart; i += 1) {
      const slice = partQuestions.slice(i * perPage, (i + 1) * perPage);
      if (slice.length > 0) {
        pages.push({
          pageIndex: pages.length,
          part: partMeta.part,
          partMeta,
          pageInPart: i + 1,
          totalPagesInPart,
          questions: slice,
        });
      }
    }
  }

  return pages;
}

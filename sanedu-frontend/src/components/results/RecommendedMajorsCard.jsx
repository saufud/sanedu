const SECTION_HEADING_REGEX = /^Rekomendasi Jurusan\s*:\s*$/i;
const MAJOR_LINE_REGEX =
  /^#?(\d+)[.)]\s+(.+?)\s*\(\s*(saintek|soshum)\s*\)(?:\s*[:–—-].*|\s*[.]?)?$/i;
const EMOJI_REGEX =
  /[#*\d]\uFE0F?\u20E3|[\p{Emoji_Presentation}\p{Extended_Pictographic}][\uFE0E\uFE0F\u200D\u{E0020}-\u{E007F}]*/gu;

function formatMajorName(rawName) {
  return rawName
    .replace(EMOJI_REGEX, '')
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/(^|[\s(/-])\p{L}/gu, (letter) => letter.toUpperCase());
}

export function parseRecommendedMajors(text) {
  if (typeof text !== 'string' || !text.trim()) return [];

  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const headingIndex = lines.findIndex((line) =>
    SECTION_HEADING_REGEX.test(line)
  );
  const startIndex = headingIndex === -1 ? 0 : headingIndex + 1;
  const majors = [];

  for (const line of lines.slice(startIndex)) {
    const match = line.match(MAJOR_LINE_REGEX);
    if (!match) continue;

    const [, rank, rawName, rawField] = match;
    const major = formatMajorName(rawName);
    if (!major) continue;

    majors.push({
      rank,
      major,
      field: rawField.toLowerCase() === 'saintek' ? 'Saintek' : 'Soshum',
    });
  }

  return majors;
}

export default function RecommendedMajorsCard({ text = '' }) {
  const majors = parseRecommendedMajors(text);

  if (majors.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="recommended-majors-title"
      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6"
    >
      <h2
        id="recommended-majors-title"
        className="text-base font-bold text-[#0A1931]"
      >
        Rekomendasi Jurusan
      </h2>

      <ol className="mt-4 flex flex-col gap-2.5">
        {majors.map(({ rank, major, field }, index) => (
          <li
            key={`${rank}-${major}-${index}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#FAFAFC] p-3.5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0055CC] text-sm font-bold text-white">
                {rank}
              </span>
              <span className="min-w-0 flex-1 text-sm leading-snug font-bold text-[#0A1931]">
                {major}
              </span>
            </div>

            <span className="shrink-0 rounded-full border border-blue-200/60 bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
              {field}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

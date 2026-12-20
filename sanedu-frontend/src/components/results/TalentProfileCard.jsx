import { Award } from 'lucide-react';

function toFiniteScore(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getTopTalentScores(scores = []) {
  if (!Array.isArray(scores) || scores.length === 0) return [];

  const talentItems = scores.filter((item) => item?.domain === 'talent');
  if (talentItems.length === 0) return [];

  const flaggedTop = talentItems.filter((item) => item.is_top === true);
  if (flaggedTop.length > 0) {
    return flaggedTop;
  }

  const numericScores = talentItems
    .map((item) => toFiniteScore(item.score))
    .filter((value) => value !== null);

  if (numericScores.length === 0) return [];

  const maxScore = Math.max(...numericScores);
  return talentItems.filter((item) => toFiniteScore(item.score) === maxScore);
}

export default function TalentProfileCard({ scores = [] }) {
  const topTalents = getTopTalentScores(scores);

  if (topTalents.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="talent-profile-title"
      className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-7"
    >
      <h2
        id="talent-profile-title"
        className="text-base font-bold text-[#0A1931]"
      >
        Profil Bakat
      </h2>

      <ul className="mt-4 flex flex-wrap gap-2.5">
        {topTalents.map((item, index) => {
          const label = item.name || item.category;
          const key = item.category || `${label}-${index}`;

          return (
            <li
              key={key}
              className="inline-flex items-center gap-2 rounded-full border border-blue-200/60 bg-[#EBF3FF] px-4 py-2 text-sm font-semibold text-[#0055CC]"
            >
              <Award className="size-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * Formatter dan helper domain untuk Dashboard Konsultan Sanedu (API v0.2)
 */

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

const LONG_DATE_TIME_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

export function formatShortDate(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return SHORT_DATE_FORMATTER.format(date);
}

export function formatDateTime(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return `${LONG_DATE_TIME_FORMATTER.format(date)} WIB`;
}

export function getInitials(fullName = '') {
  const safeName =
    typeof fullName === 'string' ? fullName : String(fullName ?? '');
  const parts = safeName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getFallbackNameFromEmail(email) {
  if (typeof email !== 'string' || !email.trim()) return '';
  const localPart = email.trim().split('@')[0] || '';
  if (!localPart) return '';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');
}

export function resolveConsultantDisplayName(user) {
  const participantName =
    typeof user?.participant?.full_name === 'string'
      ? user.participant.full_name.trim()
      : '';
  if (participantName) return participantName;

  const directName =
    typeof user?.full_name === 'string' ? user.full_name.trim() : '';
  if (directName) return directName;

  const emailFallback = getFallbackNameFromEmail(user?.email);
  if (emailFallback) return emailFallback;

  return 'Konsultan Sanedu';
}

/**
 * Mengembalikan nama tampilan pengguna untuk modul Kelola Pengguna:
 * menggunakan full_name jika tersedia, atau fallback ke email saat full_name null/kosong.
 */
export function resolveUserDisplayName(user) {
  const directName =
    typeof user?.full_name === 'string' ? user.full_name.trim() : '';
  if (directName) return directName;

  const email = typeof user?.email === 'string' ? user.email.trim() : '';
  if (email) return email;

  return 'Pengguna Tanpa Nama';
}

export function getUserAvatarInitials(user) {
  const directName =
    typeof user?.full_name === 'string' ? user.full_name.trim() : '';
  if (directName) return getInitials(directName);

  const emailFallback = getFallbackNameFromEmail(user?.email);
  if (emailFallback) return getInitials(emailFallback);

  return getInitials(user?.email);
}

export function normalizeUserRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const id =
    typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : null;
  if (!id) return null;

  return {
    id,
    email: typeof raw.email === 'string' ? raw.email.trim() : '',
    role: raw.role === 'consultant' ? 'consultant' : 'student',
    participant_code:
      typeof raw.participant_code === 'string' && raw.participant_code.trim()
        ? raw.participant_code.trim()
        : null,
    full_name:
      typeof raw.full_name === 'string' && raw.full_name.trim()
        ? raw.full_name.trim()
        : null,
  };
}

export function computeScorePercentage(score, maxScore) {
  const numScore = Number(score);
  const numMax = Number(maxScore);
  if (!Number.isFinite(numScore) || !Number.isFinite(numMax) || numMax <= 0) {
    return 0;
  }
  return Math.min(100, Math.max(0, Math.round((numScore / numMax) * 100)));
}

export const ASSESSMENT_DIMENSION_OPTIONS = [
  { code: 'KIN', name: 'Kinestetik', domain: 'talent' },
  { code: 'EKS', name: 'Eksistensial', domain: 'talent' },
  { code: 'INTER', name: 'Interpersonal', domain: 'talent' },
  { code: 'INTRA', name: 'Intrapersonal', domain: 'talent' },
  { code: 'LOG', name: 'Logic Math', domain: 'talent' },
  { code: 'MUS', name: 'Musical', domain: 'talent' },
  { code: 'NAT', name: 'Naturalistik', domain: 'talent' },
  { code: 'VER', name: 'Verbal', domain: 'talent' },
  { code: 'SPA', name: 'Spasial', domain: 'talent' },
  { code: 'R', name: 'Realistic', domain: 'interest' },
  { code: 'I', name: 'Investigative', domain: 'interest' },
  { code: 'A', name: 'Artistic', domain: 'interest' },
  { code: 'S', name: 'Social', domain: 'interest' },
  { code: 'E', name: 'Enterprising', domain: 'interest' },
  { code: 'C', name: 'Conventional', domain: 'interest' },
];

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Mengekstrak daftar kategori teratas dari field top_categories langsung
 * atau menurunkannya dari scores[].is_top === true sesuai kontrak detail sesi backend.
 */
export function deriveTopCategories(session) {
  if (Array.isArray(session?.top_categories) && session.top_categories.length > 0) {
    return session.top_categories
      .filter((item) => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim());
  }

  if (Array.isArray(session?.scores) && session.scores.length > 0) {
    return session.scores
      .filter(
        (score) =>
          Boolean(score?.is_top) &&
          typeof score?.category === 'string' &&
          score.category.trim().length > 0
      )
      .map((score) => score.category.trim());
  }

  return [];
}

/**
 * Mengekstrak objek review dari root response session.review (kontrak BE aktual)
 * dengan fallback aman ke session.ai.review untuk kompatibilitas mode mock eksplisit.
 */
export function extractSessionReview(session) {
  const rawReview = isPlainObject(session?.review)
    ? session.review
    : isPlainObject(session?.ai?.review)
      ? session.ai.review
      : null;

  if (!rawReview) return null;

  const status =
    typeof rawReview.status === 'string' && rawReview.status.trim()
      ? rawReview.status.trim()
      : null;

  return {
    review_id:
      typeof rawReview.review_id === 'string' && rawReview.review_id.trim()
        ? rawReview.review_id.trim()
        : null,
    status,
    final_text:
      typeof rawReview.final_text === 'string' ? rawReview.final_text : null,
    reviewed_at:
      typeof rawReview.reviewed_at === 'string' && rawReview.reviewed_at.trim()
        ? rawReview.reviewed_at
        : null,
    reviewed_by:
      typeof rawReview.reviewed_by === 'string' && rawReview.reviewed_by.trim()
        ? rawReview.reviewed_by.trim()
        : null,
  };
}

/**
 * Mem-parse ai.draft sesuai kontrak backend (ai.draft.output.*),
 * dengan validasi tipe ketat dan tanpa memalsukan rekomendasi bila malformed.
 */
export function parseAiDraft(draft) {
  if (!isPlainObject(draft)) return null;

  const output = isPlainObject(draft.output) ? draft.output : null;
  const interpretationObj = isPlainObject(output?.interpretation)
    ? output.interpretation
    : null;

  const summary =
    typeof interpretationObj?.summary === 'string'
      ? interpretationObj.summary.trim()
      : typeof draft.interpretation === 'string'
        ? draft.interpretation.trim()
        : '';

  const dominantDimensions = Array.isArray(interpretationObj?.dominant_dimensions)
    ? interpretationObj.dominant_dimensions
        .filter((dim) => typeof dim === 'string' && dim.trim().length > 0)
        .map((dim) => dim.trim())
    : [];

  const dimensionNotes = Array.isArray(interpretationObj?.dimension_notes)
    ? interpretationObj.dimension_notes
        .filter(
          (item) =>
            isPlainObject(item) &&
            typeof item.note === 'string' &&
            item.note.trim().length > 0
        )
        .map((item) => ({
          dimension_code:
            typeof item.dimension_code === 'string'
              ? item.dimension_code.trim()
              : '',
          note: item.note.trim(),
        }))
    : [];

  const rawRecommendations = Array.isArray(output?.recommendations)
    ? output.recommendations
    : Array.isArray(draft.recommendations)
      ? draft.recommendations
      : null;

  const recommendations = Array.isArray(rawRecommendations)
    ? rawRecommendations
        .filter(
          (item) =>
            isPlainObject(item) &&
            typeof item.major === 'string' &&
            item.major.trim().length > 0
        )
        .map((item, idx) => ({
          rank:
            typeof item.rank === 'number' && Number.isFinite(item.rank)
              ? item.rank
              : idx + 1,
          major: item.major.trim(),
          field:
            typeof item.field === 'string' && item.field.trim()
              ? item.field.trim()
              : '',
          reason:
            typeof item.reason === 'string' && item.reason.trim()
              ? item.reason.trim()
              : '',
          related_dimensions: Array.isArray(item.related_dimensions)
            ? item.related_dimensions
                .filter((dim) => typeof dim === 'string' && dim.trim().length > 0)
                .map((dim) => dim.trim())
            : [],
        }))
        .sort((a, b) => a.rank - b.rank)
    : [];

  const hasMalformedRecommendations = Boolean(
    Array.isArray(rawRecommendations) &&
      rawRecommendations.length > 0 &&
      recommendations.length < rawRecommendations.length
  );

  const disclaimer =
    typeof output?.disclaimer === 'string' ? output.disclaimer.trim() : '';

  const isMalformedOutput =
    !summary && recommendations.length === 0 && dimensionNotes.length === 0;

  const meta = isPlainObject(output?.meta) ? output.meta : null;

  return {
    recommendationId:
      typeof draft.recommendation_id === 'string' && draft.recommendation_id.trim()
        ? draft.recommendation_id.trim()
        : null,
    configId:
      typeof draft.config_id === 'string' && draft.config_id.trim()
        ? draft.config_id.trim()
        : typeof meta?.config_id === 'string' && meta.config_id.trim()
          ? meta.config_id.trim()
          : null,
    modelName:
      typeof draft.model_name === 'string' && draft.model_name.trim()
        ? draft.model_name.trim()
        : typeof meta?.model === 'string' && meta.model.trim()
          ? meta.model.trim()
          : null,
    promptVersion:
      typeof draft.prompt_version === 'string' && draft.prompt_version.trim()
        ? draft.prompt_version.trim()
        : typeof meta?.prompt_version === 'string' && meta.prompt_version.trim()
          ? meta.prompt_version.trim()
          : null,
    createdAt:
      typeof draft.created_at === 'string' && draft.created_at.trim()
        ? draft.created_at
        : typeof meta?.generated_at === 'string' && meta.generated_at.trim()
          ? meta.generated_at
          : null,
    summary,
    dominantDimensions,
    dimensionNotes,
    recommendations,
    disclaimer,
    hasMalformedRecommendations,
    isMalformedOutput,
  };
}

/**
 * Normalisasi satu baris item dari GET /api/v1/admin/sessions agar selalu memakai session_id
 * serta aman terhadap nilai null atau array kosong.
 */
export function normalizeSessionListItem(raw) {
  if (!isPlainObject(raw)) return null;

  const sessionId =
    typeof raw.session_id === 'string' && raw.session_id.trim()
      ? raw.session_id.trim()
      : typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : null;

  if (!sessionId) return null;

  const recommendedMajors = Array.isArray(raw.recommended_majors)
    ? raw.recommended_majors
        .filter(
          (item) =>
            isPlainObject(item) &&
            typeof item.major === 'string' &&
            item.major.trim().length > 0
        )
        .map((item, idx) => ({
          rank:
            typeof item.rank === 'number' && Number.isFinite(item.rank)
              ? item.rank
              : idx + 1,
          major: item.major.trim(),
          field:
            typeof item.field === 'string' && item.field.trim()
              ? item.field.trim()
              : '',
        }))
    : [];

  const topCategories = Array.isArray(raw.top_categories)
    ? raw.top_categories
        .filter((cat) => typeof cat === 'string' && cat.trim().length > 0)
        .map((cat) => cat.trim())
    : [];

  return {
    session_id: sessionId,
    participant_code:
      typeof raw.participant_code === 'string' ? raw.participant_code : '',
    full_name: typeof raw.full_name === 'string' ? raw.full_name : '',
    status: typeof raw.status === 'string' ? raw.status : 'in_progress',
    ai_status:
      typeof raw.ai_status === 'string' && raw.ai_status.trim()
        ? raw.ai_status.trim()
        : null,
    released: Boolean(raw.released),
    top_categories: topCategories,
    recommended_majors: recommendedMajors,
    review_status:
      typeof raw.review_status === 'string' && raw.review_status.trim()
        ? raw.review_status.trim()
        : null,
    review_outdated: Boolean(raw.review_outdated),
    created_at: typeof raw.created_at === 'string' ? raw.created_at : null,
  };
}

/**
 * Normalisasi payload GET /api/v1/admin/sessions/:id sesuai kontrak backend aktual.
 */
export function normalizeSessionDetail(raw, listContext = null) {
  if (!isPlainObject(raw)) return null;

  const sessionId =
    typeof raw.session_id === 'string' && raw.session_id.trim()
      ? raw.session_id.trim()
      : typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : null;

  if (!sessionId) return null;

  const participant = isPlainObject(raw.participant)
    ? {
        participant_code:
          typeof raw.participant.participant_code === 'string'
            ? raw.participant.participant_code
            : '',
        full_name:
          typeof raw.participant.full_name === 'string'
            ? raw.participant.full_name
            : '',
      }
    : { participant_code: '', full_name: '' };

  const scores = Array.isArray(raw.scores)
    ? raw.scores
        .filter(
          (item) =>
            isPlainObject(item) &&
            typeof item.category === 'string' &&
            item.category.trim().length > 0
        )
        .map((item) => ({
          category: item.category.trim(),
          name:
            typeof item.name === 'string' && item.name.trim()
              ? item.name.trim()
              : item.category.trim(),
          domain: item.domain === 'interest' ? 'interest' : 'talent',
          score:
            typeof item.score === 'number' && Number.isFinite(item.score)
              ? item.score
              : 0,
          max_score:
            typeof item.max_score === 'number' && Number.isFinite(item.max_score)
              ? item.max_score
              : 0,
          is_top: Boolean(item.is_top),
        }))
    : [];

  const rawAi = isPlainObject(raw.ai) ? raw.ai : {};
  const review = extractSessionReview(raw);
  const reviewOutdated =
    typeof listContext?.review_outdated === 'boolean'
      ? listContext.review_outdated
      : Boolean(raw.review_outdated ?? rawAi.review_outdated);

  const normalized = {
    session_id: sessionId,
    status: typeof raw.status === 'string' ? raw.status : 'in_progress',
    created_at: typeof raw.created_at === 'string' ? raw.created_at : null,
    result_released_at:
      typeof raw.result_released_at === 'string' && raw.result_released_at.trim()
        ? raw.result_released_at
        : null,
    participant,
    scores,
    top_categories: deriveTopCategories({ ...raw, scores }),
    ai: {
      latest_status:
        typeof rawAi.latest_status === 'string' && rawAi.latest_status.trim()
          ? rawAi.latest_status.trim()
          : null,
      error_code:
        typeof rawAi.error_code === 'string' && rawAi.error_code.trim()
          ? rawAi.error_code.trim()
          : null,
      draft: isPlainObject(rawAi.draft) ? rawAi.draft : null,
    },
    review,
    review_outdated: reviewOutdated,
  };

  return normalized;
}

/**
 * Menyusun draf teks akhir (final_text) dari ai.draft agar konsultan
 * bisa langsung menyunting kalimat interpretasi & rekomendasi jurusan.
 */
export function buildFinalTextFromDraft(draft) {
  const parsed = parseAiDraft(draft);
  if (!parsed) return '';

  const sections = [];

  if (parsed.summary) {
    sections.push(parsed.summary);
  }

  if (parsed.recommendations.length > 0) {
    const recLines = parsed.recommendations.map((item) => {
      const fieldSuffix = item.field ? ` (${item.field})` : '';
      const reasonSuffix = item.reason ? `: ${item.reason}` : '';
      return `${item.rank}. ${item.major}${fieldSuffix}${reasonSuffix}`;
    });
    sections.push(`Rekomendasi Jurusan:\n${recLines.join('\n')}`);
  }

  if (sections.length === 0 && parsed.dimensionNotes.length > 0) {
    const noteLines = parsed.dimensionNotes.map((item) =>
      item.dimension_code ? `${item.dimension_code}: ${item.note}` : item.note
    );
    sections.push(noteLines.join('\n'));
  }

  return sections.join('\n\n').slice(0, 4000);
}

export const SESSION_STATUS_META = {
  in_progress: {
    label: 'Berjalan',
    className: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  scored: {
    label: 'Selesai Dinilai',
    className: 'bg-[#EBF3FF] text-[#0055CC] border-[#0055CC]/20',
  },
  reviewed: {
    label: 'Sudah Ditinjau',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
};

export const AI_STATUS_META = {
  ready: {
    label: 'AI Siap',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  },
  pending: {
    label: 'AI Memproses',
    className: 'bg-amber-50 text-amber-700 border-amber-200/70',
  },
  failed: {
    label: 'AI Gagal',
    className: 'bg-rose-50 text-rose-700 border-rose-200/70',
  },
  none: {
    label: 'Belum AI',
    className: 'bg-slate-100 text-[#64748B] border-slate-200/70',
  },
};

export const REVIEW_STATUS_META = {
  none: {
    label: 'Belum Direview',
    className: 'bg-slate-100 text-[#64748B] border-slate-200/80',
  },
  approved: {
    label: 'Disetujui',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  edited: {
    label: 'Disunting',
    className: 'bg-[#EBF3FF] text-[#0055CC] border-[#0055CC]/20',
  },
  rejected: {
    label: 'Ditolak',
    className: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
};

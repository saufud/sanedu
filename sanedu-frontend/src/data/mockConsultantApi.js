/**
 * Mock data yang mencerminkan skema response JSON Kontrak API Backend Sanedu v0.2
 * secara persis (snake_case, tanpa nama sekolah/kelas/PTN/PTS).
 *
 * Siap digantikan oleh live fetch ke prefix /api/v1 dengan header Authorization: Bearer <token>.
 */

export const MOCK_HEALTH_RESPONSE = {
  status: 'ok',
  service: 'sanedu-api',
  version: '0.2.0',
  timestamp: '2026-12-12T05:30:00Z',
};

export const MOCK_AUTH_ME_RESPONSE = {
  id: 'usr_con_01',
  full_name: 'Nadia Kusuma, M.Psi.',
  email: 'nadia.konsultan@sanedu.id',
  role: 'consultant',
  participant_code: null,
  created_at: '2026-08-14T02:15:00Z',
};

const TALENT_TEMPLATE = [
  { domain: 'talent', category: 'LOG', name: 'Logika & Penalaran', max_score: 40 },
  { domain: 'talent', category: 'VER', name: 'Verbal & Bahasa', max_score: 40 },
  { domain: 'talent', category: 'SPA', name: 'Visual & Spasial', max_score: 40 },
  { domain: 'talent', category: 'INTRA', name: 'Intrapersonal & Reflektif', max_score: 40 },
  { domain: 'talent', category: 'INTER', name: 'Interpersonal & Kolaborasi', max_score: 40 },
  { domain: 'talent', category: 'KIN', name: 'Kinestetik & Praktis', max_score: 40 },
];

const INTEREST_TEMPLATE = [
  { domain: 'interest', category: 'R', name: 'Realistic', max_score: 30 },
  { domain: 'interest', category: 'I', name: 'Investigative', max_score: 30 },
  { domain: 'interest', category: 'A', name: 'Artistic', max_score: 30 },
  { domain: 'interest', category: 'S', name: 'Social', max_score: 30 },
  { domain: 'interest', category: 'E', name: 'Enterprising', max_score: 30 },
  { domain: 'interest', category: 'C', name: 'Conventional', max_score: 30 },
];

function buildScores(talentValues, interestValues) {
  const talentEntries = TALENT_TEMPLATE.map((item, idx) => ({
    ...item,
    score: talentValues[idx],
    is_top: false,
  }));
  const maxTalent = Math.max(...talentValues);
  const topTalentIdx = talentValues.indexOf(maxTalent);
  if (topTalentIdx >= 0) talentEntries[topTalentIdx].is_top = true;

  const interestEntries = INTEREST_TEMPLATE.map((item, idx) => ({
    ...item,
    score: interestValues[idx],
    is_top: false,
  }));
  const maxInterest = Math.max(...interestValues);
  const topInterestIdx = interestValues.indexOf(maxInterest);
  if (topInterestIdx >= 0) interestEntries[topInterestIdx].is_top = true;

  return [...talentEntries, ...interestEntries];
}

const ARCHETYPE_DRAFTS = [
  {
    talentValues: [37, 29, 31, 35, 24, 20],
    interestValues: [14, 28, 17, 15, 19, 25],
    top_categories: ['LOG', 'I'],
    interpretation:
      'Peserta menunjukkan kekuatan menonjol pada penalaran logis-analitis (LOG) yang dipadukan dengan minat eksplorasi ilmiah (Investigative) dan kerapian pengolahan data (Conventional). Pola ini mencerminkan kenyamanan tinggi saat memecahkan persoalan kuantitatif, menguji hipotesis, serta membangun model pengambilan keputusan berbasis bukti.',
    recommendations: [
      {
        rank: 1,
        major: 'Statistika',
        field: 'Saintek',
        reason:
          'Sangat selaras dengan ketajaman penalaran logis dan ketertarikan kuat pada analisis pola data serta pemodelan probabilistik.',
        related_dimensions: ['LOG', 'I', 'C'],
      },
      {
        rank: 2,
        major: 'Sains Data',
        field: 'Saintek',
        reason:
          'Memadukan analisis investigatif dan pemecahan masalah terstruktur untuk menghasilkan wawasan yang dapat diterapkan lintas sektor.',
        related_dimensions: ['LOG', 'I', 'INTRA'],
      },
      {
        rank: 3,
        major: 'Aktuaria',
        field: 'Saintek',
        reason:
          'Cocok bagi profil teliti yang menyukai perhitungan risiko, matematika terapan, dan standar kerja yang sistematis.',
        related_dimensions: ['LOG', 'C', 'I'],
      },
    ],
  },
  {
    talentValues: [27, 34, 36, 38, 28, 22],
    interestValues: [12, 20, 29, 22, 18, 13],
    top_categories: ['INTRA', 'A'],
    interpretation:
      'Peserta memiliki kepekaan reflektif yang sangat matang (INTRA) bersamaan dengan imajinasi visual-spasial dan dorongan ekspresi kreatif (Artistic). Karakter ini kuat dalam menerjemahkan gagasan abstrak menjadi karya visual maupun narasi komunikatif yang bermakna.',
    recommendations: [
      {
        rank: 1,
        major: 'Desain Komunikasi Visual',
        field: 'Seni & Desain',
        reason:
          'Menyalurkan kekuatan visual-spasial dan ekspresi artistik ke dalam perancangan identitas visual, ilustrasi, serta media digital.',
        related_dimensions: ['SPA', 'A', 'INTRA'],
      },
      {
        rank: 2,
        major: 'Arsitektur',
        field: 'Saintek',
        reason:
          'Menggabungkan kepekaan ruang, estetika artistik, dan refleksi mendalam terhadap fungsi ruang bagi manusia.',
        related_dimensions: ['SPA', 'A', 'LOG'],
      },
      {
        rank: 3,
        major: 'Ilmu Komunikasi',
        field: 'Soshum',
        reason:
          'Memanfaatkan kecakapan verbal dan kreativitas konsep untuk merancang pesan strategis di berbagai kanal media.',
        related_dimensions: ['VER', 'A', 'INTER'],
      },
    ],
  },
  {
    talentValues: [28, 36, 23, 33, 38, 21],
    interestValues: [11, 21, 18, 29, 24, 16],
    top_categories: ['INTER', 'S'],
    interpretation:
      'Peserta menonjol pada empati interpersonal (INTER), komunikasi verbal yang jelas, dan motivasi kuat untuk mendampingi perkembangan orang lain (Social). Profil ini berkembang optimal pada lingkungan kolaboratif yang menekankan pemahaman perilaku manusia dan dampak sosial.',
    recommendations: [
      {
        rank: 1,
        major: 'Psikologi',
        field: 'Soshum',
        reason:
          'Mempertemukan kepekaan interpersonal, pemahaman reflektif, serta minat investigatif terhadap dinamika perilaku manusia.',
        related_dimensions: ['INTER', 'S', 'INTRA'],
      },
      {
        rank: 2,
        major: 'Bimbingan dan Konseling',
        field: 'Pendidikan',
        reason:
          'Selaras dengan kemampuan mendengar aktif dan komitmen mendampingi pengambilan keputusan individu secara terarah.',
        related_dimensions: ['INTER', 'S', 'VER'],
      },
      {
        rank: 3,
        major: 'Kesehatan Masyarakat',
        field: 'Kesehatan',
        reason:
          'Mengoptimalkan peran edukasi, kolaborasi komunitas, dan perancangan program preventif berbasis kebutuhan masyarakat.',
        related_dimensions: ['S', 'INTER', 'I'],
      },
    ],
  },
  {
    talentValues: [35, 31, 27, 29, 36, 24],
    interestValues: [15, 19, 16, 23, 29, 22],
    top_categories: ['INTER', 'E'],
    interpretation:
      'Peserta memperlihatkan kombinasi kuat antara inisiatif kepemimpinan (Enterprising), kecakapan interpersonal (INTER), dan analisis praktis. Peserta terdorong oleh target terukur, negosiasi, serta pengelolaan sumber daya dalam tim.',
    recommendations: [
      {
        rank: 1,
        major: 'Manajemen Bisnis',
        field: 'Soshum',
        reason:
          'Mewadahi jiwa kepemimpinan, pengambilan keputusan strategis, dan keterampilan membangun kerja sama lintas pemangku kepentingan.',
        related_dimensions: ['E', 'INTER', 'LOG'],
      },
      {
        rank: 2,
        major: 'Ekonomi Pembangunan',
        field: 'Soshum',
        reason:
          'Menghubungkan analisis logis terhadap kebijakan publik dengan minat memahami dinamika pasar dan pertumbuhan ekonomi.',
        related_dimensions: ['LOG', 'E', 'C'],
      },
      {
        rank: 3,
        major: 'Hukum',
        field: 'Soshum',
        reason:
          'Cocok bagi profil persuasif dengan argumentasi verbal yang terstruktur dan ketegasan dalam menganalisis kasus.',
        related_dimensions: ['VER', 'E', 'INTER'],
      },
    ],
  },
  {
    talentValues: [36, 26, 34, 28, 23, 35],
    interestValues: [28, 26, 15, 13, 18, 21],
    top_categories: ['LOG', 'R'],
    interpretation:
      'Peserta memadukan ketajaman logika teknis (LOG), kecakapan praktis-kinestetik (KIN), serta minat kerja nyata berbasis sistem dan perangkat (Realistic-Investigative). Profil ini unggul dalam merancang, menguji, dan mengoptimalkan solusi rekayasa.',
    recommendations: [
      {
        rank: 1,
        major: 'Teknik Elektro',
        field: 'Saintek',
        reason:
          'Memanfaatkan ketelitian logis dan minat eksperimen perangkat keras maupun sistem kendali otomatis.',
        related_dimensions: ['LOG', 'R', 'I'],
      },
      {
        rank: 2,
        major: 'Teknik Informatika',
        field: 'Saintek',
        reason:
          'Menyelaraskan pemecahan masalah algoritmik dengan pembangunan sistem perangkat lunak yang aplikatif.',
        related_dimensions: ['LOG', 'I', 'R'],
      },
      {
        rank: 3,
        major: 'Teknik Industri',
        field: 'Saintek',
        reason:
          'Menggabungkan efisiensi sistem teknis, analisis data operasional, dan perancangan alur kerja yang optimal.',
        related_dimensions: ['LOG', 'R', 'C'],
      },
    ],
  },
  {
    talentValues: [34, 32, 26, 37, 29, 20],
    interestValues: [16, 27, 19, 24, 15, 22],
    top_categories: ['INTRA', 'I'],
    interpretation:
      'Peserta memiliki kemandirian belajar yang tinggi (INTRA) dengan rasa ingin tahu ilmiah yang mendalam (Investigative). Kecenderungan ini sangat mendukung bidang studi berbasis riset, observasi mendalam, dan pengembangan pengetahuan terapan.',
    recommendations: [
      {
        rank: 1,
        major: 'Farmasi',
        field: 'Kesehatan',
        reason:
          'Cocok dengan ketekunan riset laboratorium, ketelitian prosedur, dan minat kuat pada ilmu hayati terapan.',
        related_dimensions: ['I', 'INTRA', 'C'],
      },
      {
        rank: 2,
        major: 'Bioteknologi',
        field: 'Saintek',
        reason:
          'Memberikan ruang eksplorasi ilmiah dan inovasi berbasis penelitian biologis yang sistematis.',
        related_dimensions: ['I', 'LOG', 'INTRA'],
      },
      {
        rank: 3,
        major: 'Gizi',
        field: 'Kesehatan',
        reason:
          'Memadukan pendekatan ilmiah dan kontribusi langsung terhadap peningkatan kualitas kesehatan masyarakat.',
        related_dimensions: ['I', 'S', 'INTRA'],
      },
    ],
  },
];

/**
 * 12 sesi pertama diracik secara detail untuk menampilkan seluruh variasi status v0.2:
 * - scored + ready + none (menunggu tinjauan)
 * - scored + ready + edited + review_outdated: true
 * - scored + failed (error_code)
 * - scored + pending (AI sedang memproses)
 * - scored + ready + rejected (perlu regenerate)
 * - reviewed + approved + released: true
 * - reviewed + edited + released: true
 * - in_progress (sedang mengerjakan)
 */
const HANDCRAFTED_SESSION_SPECS = [
  {
    id: 'ses_01',
    user_id: 'usr_stu_01',
    full_name: 'Raka Pratama Wijaya',
    email: 'raka.pratama@mail.id',
    participant_code: 'SE-7K3Q9M',
    status: 'scored',
    ai_status: 'ready',
    review_status: 'none',
    review_outdated: false,
    released: false,
    created_at: '2026-12-11T09:15:00Z',
    archetypeIndex: 0,
  },
  {
    id: 'ses_02',
    user_id: 'usr_stu_02',
    full_name: 'Nayla Azzahra Putri',
    email: 'nayla.azzahra@mail.id',
    participant_code: 'SE-4M8P2N',
    status: 'scored',
    ai_status: 'ready',
    review_status: 'edited',
    review_outdated: true,
    released: false,
    created_at: '2026-12-11T07:40:00Z',
    archetypeIndex: 1,
    existing_review: {
      status: 'edited',
      final_text:
        'Nayla memiliki kecenderungan kuat pada pemikiran reflektif (INTRA) dan kepekaan estetika visual (Artistic). Disarankan memprioritaskan Desain Komunikasi Visual atau Arsitektur, dengan latihan portofolio proyek visual secara berkala sebagai penguatan.',
      reviewed_by: 'nadia.konsultan@sanedu.id',
      reviewed_at: '2026-12-11T08:10:00Z',
    },
  },
  {
    id: 'ses_03',
    user_id: 'usr_stu_03',
    full_name: 'Bagas Mahendra',
    email: 'bagas.mahendra@mail.id',
    participant_code: 'SE-9T2V5K',
    status: 'scored',
    ai_status: 'failed',
    error_code: 'AI_PROVIDER_TIMEOUT',
    review_status: 'none',
    review_outdated: false,
    released: false,
    created_at: '2026-12-10T16:22:00Z',
    archetypeIndex: 4,
  },
  {
    id: 'ses_04',
    user_id: 'usr_stu_04',
    full_name: 'Siti Rahma Hidayati',
    email: 'siti.rahma@mail.id',
    participant_code: 'SE-2C6H8R',
    status: 'scored',
    ai_status: 'pending',
    review_status: 'none',
    review_outdated: false,
    released: false,
    created_at: '2026-12-10T14:50:00Z',
    archetypeIndex: 2,
  },
  {
    id: 'ses_05',
    user_id: 'usr_stu_05',
    full_name: 'Dimas Aditya Saputra',
    email: 'dimas.aditya@mail.id',
    participant_code: 'SE-8W4L1X',
    status: 'reviewed',
    ai_status: 'ready',
    review_status: 'approved',
    review_outdated: false,
    released: true,
    result_released_at: '2026-12-10T13:15:00Z',
    created_at: '2026-12-10T08:30:00Z',
    archetypeIndex: 3,
    existing_review: {
      status: 'approved',
      final_text:
        'Dimas memperlihatkan kombinasi kuat antara inisiatif kepemimpinan (Enterprising), kecakapan interpersonal (INTER), dan analisis praktis. Rekomendasi utama adalah Manajemen Bisnis (Soshum), diikuti Ekonomi Pembangunan (Soshum) dan Hukum (Soshum).',
      reviewed_by: 'nadia.konsultan@sanedu.id',
      reviewed_at: '2026-12-10T12:45:00Z',
    },
  },
  {
    id: 'ses_06',
    user_id: 'usr_stu_06',
    full_name: 'Aulia Kirana Dewi',
    email: 'aulia.kirana@mail.id',
    participant_code: 'SE-5N9D3F',
    status: 'in_progress',
    ai_status: 'none',
    review_status: 'none',
    review_outdated: false,
    released: false,
    created_at: '2026-12-10T06:05:00Z',
    archetypeIndex: 5,
  },
  {
    id: 'ses_07',
    user_id: 'usr_stu_07',
    full_name: 'Farhan Ramadhan',
    email: 'farhan.ramadhan@mail.id',
    participant_code: 'SE-6P1J7B',
    status: 'scored',
    ai_status: 'ready',
    review_status: 'rejected',
    review_outdated: false,
    released: false,
    created_at: '2026-12-09T15:18:00Z',
    archetypeIndex: 4,
    existing_review: {
      status: 'rejected',
      final_text: null,
      reviewed_by: 'nadia.konsultan@sanedu.id',
      reviewed_at: '2026-12-09T16:40:00Z',
    },
  },
  {
    id: 'ses_08',
    user_id: 'usr_stu_08',
    full_name: 'Keisha Maharani',
    email: 'keisha.maharani@mail.id',
    participant_code: 'SE-3G7Y4Z',
    status: 'reviewed',
    ai_status: 'ready',
    review_status: 'edited',
    review_outdated: false,
    released: true,
    result_released_at: '2026-12-09T11:30:00Z',
    created_at: '2026-12-09T07:55:00Z',
    archetypeIndex: 5,
    existing_review: {
      status: 'edited',
      final_text:
        'Keisha memiliki kemandirian belajar tinggi (INTRA) serta ketertarikan riset yang konsisten (Investigative). Bidang Farmasi dan Bioteknologi menjadi prioritas utama, dengan Gizi sebagai alternatif yang menggabungkan pendekatan ilmiah dan layanan masyarakat.',
      reviewed_by: 'nadia.konsultan@sanedu.id',
      reviewed_at: '2026-12-09T11:10:00Z',
    },
  },
  {
    id: 'ses_09',
    user_id: 'usr_stu_09',
    full_name: 'Gibran Alfarizi',
    email: 'gibran.alfarizi@mail.id',
    participant_code: 'SE-1R5X9C',
    status: 'scored',
    ai_status: 'ready',
    review_status: 'none',
    review_outdated: false,
    released: false,
    created_at: '2026-12-08T14:20:00Z',
    archetypeIndex: 2,
  },
  {
    id: 'ses_10',
    user_id: 'usr_stu_10',
    full_name: 'Zahra Salsabila',
    email: 'zahra.salsabila@mail.id',
    participant_code: 'SE-9B4K2T',
    status: 'in_progress',
    ai_status: 'none',
    review_status: 'none',
    review_outdated: false,
    released: false,
    created_at: '2026-12-08T10:12:00Z',
    archetypeIndex: 1,
  },
];

/**
 * 32 sesi tambahan sehingga total seluruh sesi = 42 dengan distribusi tepat:
 * - Total Sesi Tes: 42
 * - Menunggu Tinjauan (status=scored, released=false): 14 (sudah ada 6 di atas + 8 di bawah)
 * - Sudah Dirilis ke Siswa (released=true): 23 (sudah ada 2 di atas + 21 di bawah)
 * - Sesi Berjalan (status=in_progress): 5 (sudah ada 2 di atas + 3 di bawah)
 */
const EXTRA_STUDENT_NAMES = [
  'Naufal Hakim',
  'Clarissa Gunawan',
  'Reza Firmansyah',
  'Intan Permatasari',
  'Yoga Pradipta',
  'Tiara Kusumawardhani',
  'Ilham Nugroho',
  'Putri Amanda Sari',
  'Fajar Setiawan',
  'Melati Anggraini',
  'Hafizuddin Akbar',
  'Salsabila Nuraini',
  'Rizky Maulana',
  'Dinda Kartika',
  'Alvin Darmawan',
  'Nadira Syafira',
  'Bima Sakti Putra',
  'Ayu Lestari',
  'Kevin Oktavian',
  'Syifa Khairunnisa',
  'Arif Budiman',
  'Cinta Larasati',
  'Fikri Hidayatullah',
  'Laila Fitriani',
  'Rendra Wijaya',
  'Shinta Wulandari',
  'Gilang Ramadhan',
  'Mutiara Hasanah',
  'Zaki Mubarok',
  'Vania Nathania',
  'Taufik Ismail',
  'Anisa Rahmawati',
];

function createParticipantCode(index) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let seed = (index + 17) * 7919;
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    seed = (seed * 1103515245 + 12345) % 2147483647;
    code += alphabet[seed % alphabet.length];
  }
  return `SE-${code}`;
}

function createEmailFromName(fullName) {
  return `${fullName
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join('.')}@mail.id`;
}

function hydrateSessionRecord(spec) {
  const archetype = ARCHETYPE_DRAFTS[spec.archetypeIndex % ARCHETYPE_DRAFTS.length];
  const isInProgress = spec.status === 'in_progress';
  const scores = isInProgress
    ? []
    : buildScores(archetype.talentValues, archetype.interestValues);

  const hasDraft = spec.ai_status === 'ready';
  const recId = `rec_${spec.id}`;
  const draft = hasDraft
    ? {
        recommendation_id: recId,
        model_name: 'gemini-2.5-pro',
        prompt_version: 'v0.2.4',
        created_at: spec.created_at,
        interpretation: archetype.interpretation,
        recommendations: archetype.recommendations.map((rec) => ({
          ...rec,
          related_dimensions: [...rec.related_dimensions],
        })),
      }
    : null;

  const review = spec.existing_review
    ? {
        recommendation_id: recId,
        ...spec.existing_review,
      }
    : null;

  return {
    id: spec.id,
    status: spec.status,
    created_at: spec.created_at,
    result_released_at: spec.released ? spec.result_released_at || spec.created_at : null,
    participant: {
      user_id: spec.user_id,
      full_name: spec.full_name,
      email: spec.email,
      participant_code: spec.participant_code,
    },
    top_categories: isInProgress ? [] : [...archetype.top_categories],
    recommended_majors: hasDraft
      ? archetype.recommendations.map((rec) => ({
          rank: rec.rank,
          major: rec.major,
          field: rec.field,
        }))
      : [],
    scores,
    ai: {
      latest_status: spec.ai_status,
      error_code: spec.error_code || null,
      review_status: spec.review_status,
      review_outdated: Boolean(spec.review_outdated),
      draft,
      review,
    },
  };
}

function generateInitialSessions() {
  const extraSpecs = EXTRA_STUDENT_NAMES.map((fullName, idx) => {
    const seq = idx + 11;
    const day = Math.max(1, 28 - Math.floor(idx / 2));
    const month = day > 8 ? '11' : '12';
    const isoDate = `2026-${month}-${String(day).padStart(2, '0')}T0${(idx % 8) + 1}:25:00Z`;
    const archetype = ARCHETYPE_DRAFTS[idx % ARCHETYPE_DRAFTS.length];

    // 8 scored waiting review (idx 0..7)
    if (idx < 8) {
      const reviewStatus = idx === 2 ? 'approved' : 'none';
      return {
        id: `ses_${String(seq).padStart(2, '0')}`,
        user_id: `usr_stu_${String(seq).padStart(2, '0')}`,
        full_name: fullName,
        email: createEmailFromName(fullName),
        participant_code: createParticipantCode(seq),
        status: 'scored',
        ai_status: 'ready',
        review_status: reviewStatus,
        review_outdated: false,
        released: false,
        created_at: isoDate,
        archetypeIndex: idx,
        existing_review:
          reviewStatus === 'approved'
            ? {
                status: 'approved',
                final_text: `${archetype.interpretation}\n\nRekomendasi Utama: ${archetype.recommendations[0].major} (${archetype.recommendations[0].field}).`,
                reviewed_by: 'nadia.konsultan@sanedu.id',
                reviewed_at: isoDate,
              }
            : null,
      };
    }

    // 3 in_progress (idx 8..10)
    if (idx < 11) {
      return {
        id: `ses_${String(seq).padStart(2, '0')}`,
        user_id: `usr_stu_${String(seq).padStart(2, '0')}`,
        full_name: fullName,
        email: createEmailFromName(fullName),
        participant_code: createParticipantCode(seq),
        status: 'in_progress',
        ai_status: 'none',
        review_status: 'none',
        review_outdated: false,
        released: false,
        created_at: isoDate,
        archetypeIndex: idx,
      };
    }

    // 21 released (idx 11..31)
    const revStatus = idx % 3 === 0 ? 'edited' : 'approved';
    return {
      id: `ses_${String(seq).padStart(2, '0')}`,
      user_id: `usr_stu_${String(seq).padStart(2, '0')}`,
      full_name: fullName,
      email: createEmailFromName(fullName),
      participant_code: createParticipantCode(seq),
      status: 'reviewed',
      ai_status: 'ready',
      review_status: revStatus,
      review_outdated: false,
      released: true,
      result_released_at: isoDate,
      created_at: isoDate,
      archetypeIndex: idx,
      existing_review: {
        status: revStatus,
        final_text: `${archetype.interpretation}\n\nRekomendasi Jurusan:\n1. ${archetype.recommendations[0].major} (${archetype.recommendations[0].field})\n2. ${archetype.recommendations[1].major} (${archetype.recommendations[1].field})\n3. ${archetype.recommendations[2].major} (${archetype.recommendations[2].field})`,
        reviewed_by: 'nadia.konsultan@sanedu.id',
        reviewed_at: isoDate,
      },
    };
  });

  return [...HANDCRAFTED_SESSION_SPECS, ...extraSpecs].map(hydrateSessionRecord);
}

export const MOCK_SESSION_DETAILS = generateInitialSessions();

/**
 * Format item ringkas yang dikembalikan oleh GET /api/v1/admin/sessions
 */
export function toSessionListItem(detail) {
  return {
    id: detail.id,
    full_name: detail.participant.full_name,
    participant_code: detail.participant.participant_code,
    status: detail.status,
    ai_status: detail.ai.latest_status,
    top_categories: detail.top_categories,
    recommended_majors: detail.recommended_majors,
    review_status: detail.ai.review_status,
    review_outdated: detail.ai.review_outdated,
    released: detail.result_released_at !== null,
    result_released_at: detail.result_released_at,
    created_at: detail.created_at,
  };
}

export const MOCK_USERS = [
  {
    id: 'usr_con_01',
    full_name: 'Nadia Kusuma, M.Psi.',
    email: 'nadia.konsultan@sanedu.id',
    role: 'consultant',
    participant_code: null,
    created_at: '2026-08-14T02:15:00Z',
  },
  {
    id: 'usr_con_02',
    full_name: 'Dr. Hendra Santoso',
    email: 'hendra.santoso@sanedu.id',
    role: 'consultant',
    participant_code: null,
    created_at: '2026-09-02T04:00:00Z',
  },
  {
    id: 'usr_con_03',
    full_name: 'Larasati Pramesti, S.Psi.',
    email: 'larasati.pramesti@sanedu.id',
    role: 'consultant',
    participant_code: null,
    created_at: '2026-10-11T08:30:00Z',
  },
  ...MOCK_SESSION_DETAILS.slice(0, 18).map((session) => ({
    id: session.participant.user_id,
    full_name: session.participant.full_name,
    email: session.participant.email,
    role: 'student',
    participant_code: session.participant.participant_code,
    created_at: session.created_at,
  })),
];

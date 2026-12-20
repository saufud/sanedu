import { ADMIN_ASSESSMENT_STATUS } from '@/lib/adminStudentResults';

// Skor contoh untuk Bagian I, II, dan III. Total maksimum tiap dimensi adalah 35.
function riasecParts(code, scores) {
  const maxima = code === 'R' || code === 'I' ? [10, 10, 15] : [11, 11, 13];
  return scores.map((score, index) => ({ score, max: maxima[index] }));
}

function riasecResult(scores) {
  return Object.fromEntries(
    Object.entries(scores).map(([code, parts]) => [
      code,
      riasecParts(code, parts),
    ])
  );
}

export const mockAdminOverview = {
  registered: 142,
  registeredThisWeek: 12,
  completed: 98,
  inProgress: 29,
  dominantInterest: { label: 'Investigative (I)', share: 34 },
};

export const mockAdminStudents = [
  {
    id: 'std-001',
    name: 'Alya Putri Ramadhani',
    email: 'alya.ramadhani@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.COMPLETED,
    completedAt: '2026-12-08',
    talentScores: [38, 41, 35],
    riasecScores: riasecResult({
      R: [7, 7, 10],
      I: [9, 9, 14],
      A: [10, 9, 11],
      S: [7, 8, 9],
      E: [6, 6, 8],
      C: [8, 8, 9],
    }),
    recommendations: [
      {
        title: 'Sistem Informasi',
        match: 95,
        reason:
          'Skor Investigative yang tinggi mendukung analisis kebutuhan sistem. Minat Artistic melengkapi kemampuan itu saat merancang pengalaman pengguna.',
      },
      {
        title: 'Informatika',
        match: 92,
        reason:
          'Ketertarikan pada pemecahan masalah dan eksperimen selaras dengan pemrograman serta pengembangan perangkat lunak.',
      },
      {
        title: 'Desain Komunikasi Visual',
        match: 87,
        reason:
          'Minat Artistic yang kuat mendukung eksplorasi visual. Kemampuan analitis dapat membantu siswa menguji efektivitas rancangan.',
      },
    ],
  },
  {
    id: 'std-002',
    name: 'Fajar Rizky Pratama',
    email: 'fajar.pratama@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.COMPLETED,
    completedAt: '2026-12-07',
    talentScores: [40, 39, 38],
    riasecScores: riasecResult({
      R: [10, 9, 14],
      I: [8, 9, 12],
      A: [6, 5, 8],
      S: [6, 7, 7],
      E: [7, 6, 8],
      C: [8, 8, 10],
    }),
    recommendations: [
      {
        title: 'Teknik Mesin',
        match: 96,
        reason:
          'Skor Realistic dan Investigative mendukung minat pada perancangan, pengujian, dan perbaikan sistem mekanik.',
      },
      {
        title: 'Teknik Elektro',
        match: 92,
        reason:
          'Minat terhadap aktivitas praktik dan analisis cocok untuk eksperimen rangkaian serta pengukuran di laboratorium.',
      },
      {
        title: 'Teknik Industri',
        match: 88,
        reason:
          'Kombinasi minat teknis dan ketelitian mendukung pemetaan alur kerja serta perbaikan proses produksi.',
      },
    ],
  },
  {
    id: 'std-003',
    name: 'Salsabila Nur Aini',
    email: 'salsabila.aini@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.IN_PROGRESS,
    talentScores: [36, 39, 35],
  },
  {
    id: 'std-004',
    name: 'Dimas Aditya Nugraha',
    email: 'dimas.nugraha@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.COMPLETED,
    completedAt: '2026-12-05',
    talentScores: [37, 40, 41],
    riasecScores: riasecResult({
      R: [6, 6, 9],
      I: [7, 8, 10],
      A: [10, 9, 11],
      S: [11, 10, 12],
      E: [8, 7, 10],
      C: [6, 7, 8],
    }),
    recommendations: [
      {
        title: 'Psikologi',
        match: 94,
        reason:
          'Minat Social yang dominan mendukung ketertarikan pada perilaku manusia dan pendampingan. Minat Artistic membantu dalam komunikasi dan penyusunan materi edukasi.',
      },
      {
        title: 'Bimbingan dan Konseling',
        match: 91,
        reason:
          'Ketertarikan pada aktivitas yang melibatkan orang lain cocok untuk praktik konseling dan pendampingan siswa.',
      },
      {
        title: 'Ilmu Komunikasi',
        match: 88,
        reason:
          'Gabungan minat Social dan Artistic mendukung riset audiens serta penyampaian pesan yang kreatif.',
      },
    ],
  },
  {
    id: 'std-005',
    name: 'Naufal Akbar Maulana',
    email: 'naufal.maulana@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.NOT_STARTED,
  },
  {
    id: 'std-006',
    name: 'Keisha Anindya Putri',
    email: 'keisha.putri@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.COMPLETED,
    completedAt: '2026-12-03',
    talentScores: [39, 37, 42],
    riasecScores: riasecResult({
      R: [6, 7, 9],
      I: [8, 7, 10],
      A: [7, 7, 9],
      S: [9, 8, 10],
      E: [11, 10, 12],
      C: [10, 10, 11],
    }),
    recommendations: [
      {
        title: 'Manajemen',
        match: 96,
        reason:
          'Skor Enterprising dan Conventional mendukung minat pada kepemimpinan tim, pengambilan keputusan, dan perencanaan operasional.',
      },
      {
        title: 'Administrasi Bisnis',
        match: 92,
        reason:
          'Minat terhadap koordinasi dan pekerjaan terstruktur cocok untuk pengelolaan proses bisnis serta proyek.',
      },
      {
        title: 'Akuntansi',
        match: 88,
        reason:
          'Skor Conventional yang tinggi selaras dengan pengolahan data keuangan dan aktivitas pencatatan yang membutuhkan ketelitian.',
      },
    ],
  },
  {
    id: 'std-007',
    name: 'Rafi Muhammad Hidayat',
    email: 'rafi.hidayat@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.IN_PROGRESS,
    talentScores: [35, 37, 38],
  },
  {
    id: 'std-008',
    name: 'Zahra Aulia Rahman',
    email: 'zahra.rahman@example.com',
    role: 'Siswa',
    status: ADMIN_ASSESSMENT_STATUS.NOT_STARTED,
  },
];

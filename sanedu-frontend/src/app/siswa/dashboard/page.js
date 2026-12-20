import StudentDashboard from '@/components/dashboard/StudentDashboard';

const assessmentSteps = [
  {
    id: 'tes-bakat',
    stepNumber: 1,
    badgeLabel: 'Tahap 01',
    title: 'Tahap 01: Tes Bakat',
    confirmationTitle: 'Mulai Tahap 01: Tes Bakat?',
    confirmationSummary:
      '27 pernyataan • Skala 1–5 • Progres tersimpan otomatis.',
    status: 'active',
    statusLabel: 'Siap Dikerjakan',
    metaItems: ['27 pernyataan', 'Skala 1–5'],
    metaSummary: '27 pernyataan • Skala 1–5',
    description:
      'Beri skala 1–5 (Sangat Tidak Setuju hingga Sangat Setuju) pada kebiasaan dan gaya belajarmu.',
    ctaLabel: 'Mulai Tes Bakat',
    href: '/siswa/tes/bakat',
    previewType: 'likert',
  },
  {
    id: 'tes-minat',
    stepNumber: 2,
    badgeLabel: 'Tahap 02',
    title: 'Tahap 02: Tes Minat',
    confirmationTitle: 'Mulai Tahap 02: Tes Minat?',
    confirmationSummary:
      '210 pernyataan • Suka / Tidak Suka • Progres tersimpan otomatis.',
    status: 'available',
    statusLabel: 'Siap Dikerjakan',
    metaItems: ['210 pernyataan', 'Suka / Tidak Suka'],
    metaSummary: '210 pernyataan • Suka / Tidak Suka',
    description:
      'Pilih cepat Suka atau Tidak Suka untuk berbagai aktivitas, kemampuan, dan profesi impian.',
    ctaLabel: 'Mulai Tes Minat',
    href: '/siswa/tes/minat',
    previewType: 'interest-toggle',
  },
];

export const metadata = {
  title: 'Beranda Tes — Dashboard Siswa Sanedu',
  description:
    'Portal asesmen pemetaan minat dan bakat siswa di platform Sanedu.',
};

export default function StudentDashboardPage() {
  return (
    <StudentDashboard
      assessmentSteps={assessmentSteps}
      dashboardHref="/siswa/dashboard"
    />
  );
}

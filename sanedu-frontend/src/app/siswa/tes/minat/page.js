import StudentAssessment from '@/components/assessment/StudentAssessment';

export const metadata = {
  title: 'Tahap 2: Tes Minat (RIASEC) — Sanedu',
  description:
    'Halaman pengerjaan Tahap 2: Tes Minat berbasis teori RIASEC untuk memetakan minat aktivitas, kemampuan, dan profesi siswa di Sanedu.',
};

export default function InterestAssessmentPage() {
  return <StudentAssessment stage="minat" />;
}

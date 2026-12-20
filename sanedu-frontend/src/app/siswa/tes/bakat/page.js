import StudentAssessment from '@/components/assessment/StudentAssessment';

export const metadata = {
  title: 'Tahap 1: Tes Bakat — Sanedu',
  description:
    'Halaman pengerjaan Tahap 1: Tes Bakat (27 pernyataan skala 1–5) di platform asesmen minat dan bakat Sanedu.',
};

export default function TalentAssessmentPage() {
  return <StudentAssessment stage="bakat" />;
}
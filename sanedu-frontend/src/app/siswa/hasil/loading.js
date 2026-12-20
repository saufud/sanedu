import { FullPageLoader } from '@/components/loading';

const RESULT_LOADING_MESSAGES = [
  'Menyiapkan tampilan laporan analisis...',
  'Menyelaraskan skor pemetaan bakat dan minat RIASEC...',
  'Memuat ringkasan rekomendasi jurusan belajarmu...',
];

export default function StudentResultLoading() {
  return (
    <FullPageLoader
      title="Menyiapkan Laporan Hasil Analisis"
      messages={RESULT_LOADING_MESSAGES}
    />
  );
}

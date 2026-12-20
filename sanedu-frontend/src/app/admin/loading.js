import { FullPageLoader } from '@/components/loading';

const ADMIN_LOADING_MESSAGES = [
  'Menyelaraskan data sesi asesmen peserta...',
  'Memuat ringkasan evaluasi bakat dan minat RIASEC...',
  'Menyiapkan tampilan ruang kerja konsultan...',
];

export default function AdminRouteLoading() {
  return (
    <FullPageLoader
      title="Menyiapkan Ruang Kerja Konsultan"
      messages={ADMIN_LOADING_MESSAGES}
    />
  );
}

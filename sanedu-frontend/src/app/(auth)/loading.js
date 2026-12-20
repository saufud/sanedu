import { FullPageLoader } from '@/components/loading';

const AUTH_LOADING_MESSAGES = [
  'Memverifikasi sesi dan keamanan akunmu...',
  'Menyiapkan formulir akses portal Sanedu...',
  'Menyelaraskan preferensi ruang asesmen...',
];

export default function AuthLoading() {
  return (
    <FullPageLoader
      title="Menyiapkan Portal Autentikasi Sanedu"
      messages={AUTH_LOADING_MESSAGES}
    />
  );
}

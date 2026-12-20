import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Masuk Akun — Sanedu',
  description:
    'Masuk ke akun siswa Sanedu untuk melanjutkan tes minat & bakat RIASEC serta melihat laporan hasil analisis dan rekomendasi jurusan kuliah.',
};

export default function LoginPage() {
  return <LoginForm />;
}

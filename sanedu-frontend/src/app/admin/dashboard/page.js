import AdminDashboard from '@/components/admin/AdminDashboard';

export const metadata = {
  title: 'Dashboard Konsultan — Sanedu',
  description:
    'Ruang kerja konsultan Sanedu untuk meninjau hasil asesmen minat bakat, draf analisis AI, rilis laporan siswa, dan manajemen akun pengguna.',
};

export default function AdminDashboardPage() {
  return <AdminDashboard />;
}

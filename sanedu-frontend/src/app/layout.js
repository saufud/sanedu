import { Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = {
  title: 'Sanedu — Platform Asesmen Minat & Bakat',
  description:
    'Pemetaan bakat dan minat RIASEC serta rekomendasi jurusan kuliah.',
  icons: {
    icon: '/images/saneedu.png',
    shortcut: '/images/saneedu.png',
    apple: '/images/saneedu.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        {children}
        <Toaster theme="light" position="top-right" richColors />
      </body>
    </html>
  );
}

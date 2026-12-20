import CtaBannerSection from '@/components/landing/CtaBannerSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import Footer from '@/components/landing/Footer';
import HeroSection from '@/components/landing/HeroSection';
import Navbar from '@/components/landing/Navbar';
import StepsSection from '@/components/landing/StepsSection';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <StepsSection />
        <FeaturesSection />
        <CtaBannerSection />
      </main>
      <Footer />
    </div>
  );
}

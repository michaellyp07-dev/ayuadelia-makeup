import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { LandingInteractive } from "@/components/LandingInteractive";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F5] text-[#18181B]">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <LandingInteractive />
      </main>
      <Footer />
    </div>
  );
}

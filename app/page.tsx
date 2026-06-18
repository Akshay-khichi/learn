// app/page.tsx
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { PipelineSection } from "@/components/landing/PipelineSection";
import { NotesSection } from "@/components/landing/NotesSection";
import { FlashcardsSection } from "@/components/landing/FlashcardsSection";
import { TutorSection } from "@/components/landing/TutorSection";
import { RevisionSection } from "@/components/landing/RevisionSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen overflow-hidden">
        <LandingNav />
        <main>
          <HeroSection />
          <PipelineSection />
          <NotesSection />
          <FlashcardsSection />
          <TutorSection />
          <RevisionSection />
          <TestimonialsSection />
          <FinalCTA />
        </main>
      </div>
    </SmoothScrollProvider>
  );
}

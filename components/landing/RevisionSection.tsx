"use client";

// components/landing/RevisionSection.tsx
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronRight, Clock } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const REVISION_DATA = {
  daysLeft: 14,
  importantTopics: [
    { name: "Quantum Mechanics", priority: "High" },
    { name: "Wave Function", priority: "High" },
    { name: "Schrödinger Equation", priority: "High" },
    { name: "Particle in a Box", priority: "Medium" },
    { name: "Quantum Entanglement", priority: "High" },
  ],
  revisionPath: [
    "1. Summary Review",
    "2. Notes Review",
    "3. Flashcards",
    "4. MCQ Practice",
    "5. Mock Test",
  ],
  expectedQuestions: [
    "Explain the concept of wave-particle duality.",
    "What is the significance of the wave function?",
    "Define the time-independent Schrödinger equation.",
  ],
};

export function RevisionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from([textRef.current, cardRef.current], {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const priorityColor = (p: string) =>
    p === "High"
      ? "text-red-400 bg-red-400/10"
      : "text-yellow-400 bg-yellow-400/10";

  return (
    <section ref={sectionRef} className="relative py-32 overflow-hidden">
      <div className="section-glow absolute top-1/2 left-0 -translate-x-1/3 -translate-y-1/2" />

      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
        {/* Mock revision dashboard */}
        <div
          ref={cardRef}
          className="rounded-2xl overflow-hidden border border-white/8 shadow-float"
          style={{ background: "#0f0f1c" }}
        >
          <div className="grid grid-cols-3 divide-x divide-white/5 text-xs">
            {/* Countdown */}
            <div className="p-5 flex flex-col items-center justify-center gap-2">
              <span className="text-muted uppercase tracking-widest text-[10px]">
                Exam Countdown
              </span>
              <span
                className="font-bold violet-gradient-text"
                style={{ fontSize: "48px", lineHeight: 1 }}
              >
                {REVISION_DATA.daysLeft}
              </span>
              <span className="text-muted">Days Left</span>
            </div>

            {/* Important topics */}
            <div className="p-4 space-y-2">
              <div className="text-muted uppercase tracking-widest text-[10px] mb-3">
                Important Topics
              </div>
              {REVISION_DATA.importantTopics.map((t, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-secondary">{t.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${priorityColor(t.priority)}`}>
                    {t.priority}
                  </span>
                </div>
              ))}
            </div>

            {/* Right col: path + questions */}
            <div className="p-4 space-y-4">
              <div>
                <div className="text-muted uppercase tracking-widest text-[10px] mb-2">
                  Revision Path
                </div>
                {REVISION_DATA.revisionPath.map((step, i) => (
                  <div key={i} className="text-secondary py-1 text-[11px]">
                    {step}
                  </div>
                ))}
              </div>
              <div>
                <div className="text-muted uppercase tracking-widest text-[10px] mb-2">
                  Expected Questions
                </div>
                {REVISION_DATA.expectedQuestions.map((q, i) => (
                  <p key={i} className="text-secondary text-[11px] leading-snug mb-1">
                    {q}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Text */}
        <div ref={textRef}>
          <div className="text-xs font-medium text-muted tracking-widest uppercase mb-4">
            05 — Revision Mode
          </div>
          <h2 className="text-title font-bold text-primary mb-4">
            Prepare Smarter.
            <br />
            Score Higher.
          </h2>
          <p className="text-secondary leading-relaxed mb-8">
            Our AI creates the perfect revision plan, highlights important
            topics, generates expected questions and builds personalized
            revision paths.
          </p>
          <button className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors">
            Explore Revision Mode <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}

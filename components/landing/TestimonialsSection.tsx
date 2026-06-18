"use client";

// components/landing/TestimonialsSection.tsx
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TESTIMONIALS = [
  {
    quote:
      "Nexora Learn changed the way I study. I understand concepts 10x faster.",
    name: "Arjun M.",
    school: "MIT Student",
    initials: "AM",
    color: "#7c3aed",
  },
  {
    quote:
      "The AI notes are insanely good. It's like having a tutor 24/7.",
    name: "Sarah L.",
    school: "Stanford Student",
    initials: "SL",
    color: "#0891b2",
  },
  {
    quote:
      "Flashcards + MCQs helped me ace my exams with confidence.",
    name: "Rohan P.",
    school: "NUS Student",
    initials: "RP",
    color: "#059669",
  },
];

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(cardsRef.current, {
        opacity: 0,
        y: 30,
        duration: 0.7,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-32 overflow-hidden bg-surface"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-12">
          <div className="text-xs font-medium text-muted tracking-widest uppercase mb-4">
            06 — Loved by Students
          </div>
          <h2 className="text-title font-bold text-primary mb-4">
            Real Students.
            <br />
            Real Results.
          </h2>
          <p className="text-secondary max-w-sm">
            Join thousands of learners who are achieving more with Nexora Learn.
          </p>
          <button className="mt-6 text-sm text-violet-400 hover:text-violet-300 transition-colors">
            View more stories →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              ref={(el) => { cardsRef.current[i] = el; }}
              className="glass-card glass-card-hover rounded-2xl p-6 relative overflow-hidden"
            >
              {/* Gradient accent */}
              <div
                className="absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10"
                style={{ background: t.color }}
              />

              <p className="text-secondary text-sm leading-relaxed mb-6">
                "{t.quote}"
              </p>

              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold text-white"
                  style={{ background: t.color }}
                >
                  {t.initials}
                </div>
                <div>
                  <div className="text-sm font-medium text-primary">
                    {t.name}
                  </div>
                  <div className="text-xs text-muted">{t.school}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

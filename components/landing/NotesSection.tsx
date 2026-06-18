"use client";

// components/landing/NotesSection.tsx
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BookOpen, ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const MOCK_NOTES = {
  title: "Quantum Mechanics.pdf",
  summary:
    "Quantum mechanics is the fundamental theory in physics that describes nature at the smallest scales of energy levels of atoms, subatomic particles, and the interactions that govern them.",
  keyPoints: [
    "Wave-particle duality",
    "Superposition",
    "Heisenberg Uncertainty Principle",
    "Quantum entanglement",
    "Probability amplitudes",
  ],
  formulas: [
    { expr: "E = hν", desc: "Planck's equation" },
    { expr: "Δx Δp ≥ ℏ/2", desc: "Heisenberg Uncertainty Principle" },
  ],
  sections: [
    "Summary",
    "Key Concepts",
    "Formulas",
    "Topic Breakdown",
    "Diagrams",
    "Examples",
  ],
  topics: [
    "Introduction",
    "Mathematical Framework",
    "Schrödinger Equation",
    "Operators",
    "Applications",
    "Conclusion",
  ],
};

export function NotesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(textRef.current, {
        opacity: 0,
        x: -40,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
      });
      gsap.from(cardRef.current, {
        opacity: 0,
        x: 40,
        y: 20,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 65%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-32 overflow-hidden bg-surface"
    >
      <div className="section-glow absolute top-1/2 right-0 translate-x-1/3 -translate-y-1/2" />

      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
        {/* Text */}
        <div ref={textRef}>
          <div className="text-xs font-medium text-muted tracking-widest uppercase mb-4">
            02 — AI Notes
          </div>
          <h2 className="text-title font-bold text-primary mb-4">
            Clear. Concise.
            <br />
            Complete.
          </h2>
          <p className="text-secondary leading-relaxed mb-8">
            Get high-quality notes with summaries, key concepts, formulas,
            diagrams and topic breakdowns — all organized beautifully.
          </p>
          <button className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors">
            Explore Notes <ChevronRight size={14} />
          </button>
        </div>

        {/* Mock Notes Card */}
        <div
          ref={cardRef}
          className="rounded-2xl overflow-hidden border border-white/8 shadow-float"
          style={{ background: "#0f0f1c" }}
        >
          {/* Title bar */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-white/6">
            <div className="flex gap-1.5">
              {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
                <div
                  key={i}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: c }}
                />
              ))}
            </div>
            <span className="text-xs text-muted flex-1 text-center">
              {MOCK_NOTES.title}
            </span>
          </div>

          {/* Content */}
          <div className="grid grid-cols-3 divide-x divide-white/5">
            {/* Sidebar */}
            <div className="p-4 space-y-1">
              {MOCK_NOTES.sections.map((s, i) => (
                <div
                  key={i}
                  className={`text-xs px-3 py-2 rounded-lg cursor-pointer ${
                    i === 0
                      ? "bg-violet-600/20 text-violet-300"
                      : "text-muted hover:text-secondary"
                  }`}
                >
                  {s}
                </div>
              ))}
            </div>

            {/* Main content */}
            <div className="col-span-2 p-4 space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-primary mb-2">
                  Summary
                </h4>
                <p className="text-xs text-secondary leading-relaxed">
                  {MOCK_NOTES.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-primary mb-2">
                  Key Concepts
                </h4>
                <ul className="space-y-1">
                  {MOCK_NOTES.keyPoints.map((p, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-secondary">
                      <div className="w-1 h-1 rounded-full bg-violet-400" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-primary mb-2">
                  Important Formulas
                </h4>
                {MOCK_NOTES.formulas.map((f, i) => (
                  <div
                    key={i}
                    className="glass-card rounded-lg px-3 py-2 mb-2 flex items-center justify-between"
                  >
                    <span
                      className="font-mono text-sm text-violet-300"
                      style={{ fontStyle: "italic" }}
                    >
                      {f.expr}
                    </span>
                    <span className="text-xs text-muted">{f.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

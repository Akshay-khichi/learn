"use client";

// components/landing/PipelineSection.tsx
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FileText,
  Cpu,
  BookOpen,
  Layers,
  CheckSquare,
  MessageSquare,
  Trophy,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    icon: FileText,
    label: "PDF",
    sub: "Upload",
    color: "#a78bfa",
    glow: "rgba(167,139,250,0.3)",
  },
  {
    icon: Cpu,
    label: "AI Engine",
    sub: "Process",
    color: "#7c3aed",
    glow: "rgba(124,58,237,0.4)",
    main: true,
  },
  {
    icon: BookOpen,
    label: "Notes",
    sub: "Summarize",
    color: "#6ee7b7",
    glow: "rgba(110,231,183,0.3)",
  },
  {
    icon: Layers,
    label: "Flashcards",
    sub: "Memorize",
    color: "#67e8f9",
    glow: "rgba(103,232,249,0.3)",
  },
  {
    icon: CheckSquare,
    label: "MCQs",
    sub: "Practice",
    color: "#fcd34d",
    glow: "rgba(252,211,77,0.3)",
  },
  {
    icon: MessageSquare,
    label: "AI Tutor",
    sub: "Understand",
    color: "#fb7185",
    glow: "rgba(251,113,133,0.3)",
  },
  {
    icon: Trophy,
    label: "Mastery",
    sub: "Achieve",
    color: "#fbbf24",
    glow: "rgba(251,191,36,0.4)",
  },
];

export function PipelineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);
  const linesRef = useRef<(HTMLDivElement | null)[]>([]);
  const headingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Heading entrance
      gsap.from(headingRef.current, {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
        },
      });

      // Steps staggered entrance
      gsap.from(stepsRef.current, {
        opacity: 0,
        y: 30,
        scale: 0.9,
        duration: 0.6,
        stagger: 0.1,
        ease: "back.out(1.3)",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
        },
      });

      // Lines animate in
      gsap.from(linesRef.current, {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.4,
        stagger: 0.1,
        delay: 0.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-32 overflow-hidden"
    >
      {/* Background glow */}
      <div
        className="section-glow absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2"
      />

      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div ref={headingRef} className="mb-16">
          <div className="text-xs font-medium text-muted tracking-widest uppercase mb-4">
            01
          </div>
          <h2 className="text-title font-bold text-primary mb-4 max-w-lg">
            From Information
            <br />
            To Understanding
          </h2>
          <p className="text-secondary max-w-sm leading-relaxed">
            We use AI to transform complex documents into clear, structured
            knowledge you can actually learn and remember.
          </p>
          <button className="mt-6 text-sm text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-2">
            Learn how →
          </button>
        </div>

        {/* Pipeline visual */}
        <div className="relative flex items-center justify-between gap-0 overflow-x-auto pb-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex items-center">
                {/* Step */}
                <div
                  ref={(el) => { stepsRef.current[i] = el; }}
                  className="flex flex-col items-center gap-3 cursor-pointer group"
                >
                  <div
                    className={`relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                      step.main
                        ? "bg-violet-600 shadow-glow-violet"
                        : "glass-card"
                    }`}
                    style={{
                      boxShadow: step.main
                        ? `0 0 30px ${step.glow}, 0 0 60px ${step.glow}`
                        : `0 0 0 1px rgba(255,255,255,0.07)`,
                    }}
                  >
                    {/* Scan line on AI Engine */}
                    {step.main && (
                      <div
                        className="absolute inset-0 rounded-2xl overflow-hidden opacity-40"
                        style={{
                          background: "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)",
                          backgroundSize: "100% 30%",
                          animation: "scan 2s ease-in-out infinite",
                        }}
                      />
                    )}
                    <Icon
                      size={22}
                      style={{ color: step.main ? "white" : step.color }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-primary whitespace-nowrap">
                      {step.label}
                    </div>
                    <div className="text-xs text-muted">{step.sub}</div>
                  </div>
                </div>

                {/* Connector line */}
                {i < STEPS.length - 1 && (
                  <div
                    ref={(el) => { linesRef.current[i] = el; }}
                    className="flex-1 mx-2 relative"
                    style={{ minWidth: "24px" }}
                  >
                    <div
                      className="h-px w-full"
                      style={{
                        background:
                          "linear-gradient(90deg, rgba(124,58,237,0.4), rgba(124,58,237,0.2))",
                      }}
                    />
                    {/* Arrow */}
                    <div
                      className="absolute right-0 top-1/2 -translate-y-1/2"
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: "4px solid rgba(124,58,237,0.5)",
                        borderTop: "3px solid transparent",
                        borderBottom: "3px solid transparent",
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

// components/landing/FinalCTA.tsx
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Upload } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function FinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      // Letters animate in staggered
      const words = headingRef.current?.querySelectorAll(".word");
      if (words) {
        gsap.from(words, {
          opacity: 0,
          y: 60,
          duration: 0.8,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
          },
        });
      }

      gsap.from(ctaRef.current, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: 0.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Rooftop city background — organized/lit version */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 100% 50% at 50% 100%, rgba(124, 58, 237, 0.15) 0%, transparent 60%),
              radial-gradient(ellipse 60% 40% at 20% 80%, rgba(93, 95, 239, 0.1) 0%, transparent 50%),
              radial-gradient(ellipse 60% 40% at 80% 70%, rgba(6, 182, 212, 0.07) 0%, transparent 50%),
              linear-gradient(180deg, #07070d 0%, #0a0a14 50%, #0d0a18 100%)
            `,
          }}
        />

        {/* Simulated organized city (more lights = understanding) */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2">
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="absolute bottom-0"
              style={{
                left: `${(i / 40) * 100}%`,
                width: "3%",
                height: `${20 + Math.sin(i * 0.7) * 15 + Math.random() * 20}%`,
                background: "rgba(93, 71, 200, 0.08)",
                borderTop: "1px solid rgba(124,58,237,0.15)",
              }}
            >
              {/* Dense lights — city is understood */}
              {Array.from({ length: 8 }).map((_, j) => (
                <div
                  key={j}
                  className="absolute"
                  style={{
                    left: `${15 + (j % 3) * 25}%`,
                    top: `${10 + Math.floor(j / 3) * 25}%`,
                    width: "20%",
                    height: "8%",
                    background: j % 3 === 0
                      ? "rgba(124,58,237,0.7)"
                      : "rgba(255,220,100,0.5)",
                    boxShadow: j % 3 === 0
                      ? "0 0 8px rgba(124,58,237,0.6)"
                      : "0 0 6px rgba(255,220,100,0.4)",
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Horizon glow — dawn/clarity */}
        <div
          className="absolute"
          style={{
            bottom: "40%",
            left: "50%",
            transform: "translateX(-50%)",
            width: "300px",
            height: "300px",
            background: "radial-gradient(circle, rgba(251,191,36,0.15) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div ref={headingRef} className="mb-10">
          {["UPLOAD.", "UNDERSTAND.", "REMEMBER.", "MASTER."].map(
            (word, i) => (
              <div
                key={i}
                className={`word block font-black leading-none tracking-tight ${
                  i === 3 ? "violet-gradient-text" : "text-primary"
                }`}
                style={{
                  fontSize: "clamp(2.5rem, 10vw, 7rem)",
                  letterSpacing: "-0.03em",
                }}
              >
                {word}
              </div>
            )
          )}
        </div>

        <div ref={ctaRef}>
          <Link href="/sign-up" className="btn-primary text-base px-8 py-4">
            <Upload size={18} />
            Start Learning
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-8 text-xs text-muted">
        <span>© 2025 Nexora Learn</span>
        <span>Privacy</span>
        <span>Terms</span>
        <span>Contact</span>
      </div>
    </section>
  );
}

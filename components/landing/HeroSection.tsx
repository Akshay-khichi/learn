'use client';

import { useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { Upload, Play } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// ── Deterministic building data (no Math.random — avoids SSR hydration mismatch) ──
const BUILDINGS = [
  { l: 0,  w: 8,  h: 35, o: 0.6, hue: 'violet' as const },
  { l: 5,  w: 5,  h: 50, o: 0.7, hue: 'blue'   as const },
  { l: 8,  w: 7,  h: 45, o: 0.65,hue: 'violet' as const },
  { l: 13, w: 4,  h: 30, o: 0.5, hue: 'cyan'   as const },
  { l: 15, w: 6,  h: 60, o: 0.8, hue: 'violet' as const },
  { l: 19, w: 5,  h: 40, o: 0.6, hue: 'blue'   as const },
  { l: 22, w: 8,  h: 55, o: 0.75,hue: 'violet' as const },
  { l: 28, w: 4,  h: 35, o: 0.55,hue: 'cyan'   as const },
  { l: 30, w: 6,  h: 70, o: 0.9, hue: 'violet' as const },
  { l: 34, w: 5,  h: 45, o: 0.65,hue: 'blue'   as const },
  { l: 37, w: 4,  h: 38, o: 0.6, hue: 'violet' as const },
  { l: 40, w: 7,  h: 80, o: 1.0, hue: 'violet' as const },
  { l: 45, w: 5,  h: 55, o: 0.75,hue: 'cyan'   as const },
  { l: 48, w: 6,  h: 65, o: 0.85,hue: 'violet' as const },
  { l: 52, w: 4,  h: 42, o: 0.65,hue: 'blue'   as const },
  { l: 54, w: 7,  h: 75, o: 0.95,hue: 'violet' as const },
  { l: 59, w: 5,  h: 50, o: 0.7, hue: 'cyan'   as const },
  { l: 62, w: 6,  h: 45, o: 0.65,hue: 'violet' as const },
  { l: 66, w: 4,  h: 35, o: 0.55,hue: 'blue'   as const },
  { l: 68, w: 7,  h: 60, o: 0.8, hue: 'violet' as const },
  { l: 73, w: 5,  h: 48, o: 0.7, hue: 'violet' as const },
  { l: 76, w: 4,  h: 38, o: 0.6, hue: 'cyan'   as const },
  { l: 78, w: 6,  h: 52, o: 0.72,hue: 'violet' as const },
  { l: 82, w: 5,  h: 40, o: 0.62,hue: 'blue'   as const },
  { l: 85, w: 7,  h: 55, o: 0.75,hue: 'violet' as const },
  { l: 90, w: 4,  h: 35, o: 0.55,hue: 'violet' as const },
  { l: 92, w: 5,  h: 45, o: 0.65,hue: 'cyan'   as const },
  { l: 95, w: 5,  h: 38, o: 0.6, hue: 'violet' as const },
] as const;

// Deterministic window light positions — seeded by building index and window index
const WINDOW_COLOR_PATTERN = [
  'rgba(124,58,237,0.7)',
  'rgba(255,220,100,0.6)',
  'rgba(100,200,255,0.5)',
  'rgba(124,58,237,0.7)',
  'rgba(255,220,100,0.6)',
  'rgba(124,58,237,0.7)',
  'rgba(100,200,255,0.5)',
  'rgba(255,220,100,0.6)',
  'rgba(124,58,237,0.7)',
  'rgba(100,200,255,0.5)',
  'rgba(124,58,237,0.7)',
  'rgba(255,220,100,0.6)',
] as const;

const WINDOW_ON_PATTERN = [true, true, false, true, true, false, true, false, true, true, false, true] as const;

const COLOR_MAP = {
  violet: 'rgba(93, 71, 200, 0.15)',
  blue:   'rgba(59, 100, 200, 0.12)',
  cyan:   'rgba(6, 150, 200, 0.10)',
} as const;

function WindowLights({ buildingIdx }: { buildingIdx: number }) {
  // Fully deterministic — no Math.random()
  const lights = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => {
      const seed = buildingIdx * 12 + i;
      return {
        x: 10 + (seed % 9) * 9,
        y: 5  + (seed % 8) * 10,
        on: WINDOW_ON_PATTERN[i % WINDOW_ON_PATTERN.length],
        color: WINDOW_COLOR_PATTERN[i % WINDOW_COLOR_PATTERN.length],
      };
    }),
  [buildingIdx]);

  return (
    <div className="absolute inset-0">
      {lights.map((l, i) =>
        l.on ? (
          <div
            key={i}
            className="absolute rounded-sm"
            style={{
              left: `${l.x}%`,
              top:  `${l.y}%`,
              width: '6%',
              height: '4%',
              background: l.color,
              boxShadow: `0 0 6px ${l.color}`,
            }}
          />
        ) : null
      )}
    </div>
  );
}

function Cityscape() {
  return (
    <div className="absolute bottom-0 left-0 right-0" style={{ height: '80%' }}>
      {BUILDINGS.map((b, i) => (
        <div
          key={i}
          className="absolute bottom-0"
          style={{
            left:   `${b.l}%`,
            width:  `${b.w}%`,
            height: `${b.h}%`,
            background: `linear-gradient(180deg, ${COLOR_MAP[b.hue]} 0%, rgba(10,10,25,0.8) 100%)`,
            border: `1px solid rgba(255,255,255,${b.o * 0.04})`,
            borderBottom: 'none',
            opacity: b.o,
          }}
        >
          <WindowLights buildingIdx={i} />
        </div>
      ))}
    </div>
  );
}

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cityRef      = useRef<HTMLDivElement>(null);
  const figureRef    = useRef<HTMLDivElement>(null);
  const contentRef   = useRef<HTMLDivElement>(null);
  const overlayRef   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(cityRef.current, {
        yPercent: 20, ease: 'none',
        scrollTrigger: { trigger: containerRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(figureRef.current, {
        yPercent: 10, ease: 'none',
        scrollTrigger: { trigger: containerRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(contentRef.current, {
        yPercent: -15, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: containerRef.current, start: '30% top', end: '80% top', scrub: true },
      });
      gsap.to(overlayRef.current, {
        opacity: 0.3, ease: 'none',
        scrollTrigger: { trigger: containerRef.current, start: '60% top', end: 'bottom top', scrub: true },
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative h-screen min-h-[700px] flex items-center overflow-hidden">
      <div ref={cityRef} className="absolute inset-0 will-change-transform" style={{ top: '-10%' }}>
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 100% 60% at 50% 100%, rgba(93,95,239,0.08) 0%, transparent 60%),
              radial-gradient(ellipse 60% 40% at 30% 80%, rgba(124,58,237,0.12) 0%, transparent 50%),
              radial-gradient(ellipse 60% 40% at 70% 70%, rgba(6,182,212,0.05) 0%, transparent 50%),
              linear-gradient(180deg, #07070d 0%, #0d0d1a 60%, #0a0a14 100%)
            `,
          }}
        />
        <Cityscape />
      </div>

      <div ref={overlayRef} className="absolute inset-0 opacity-60"
        style={{ background: 'linear-gradient(to bottom, rgba(7,7,13,0.3) 0%, transparent 40%, rgba(7,7,13,0.6) 100%)' }}
      />
      <div className="hero-glow" />

      <div ref={figureRef} className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full flex justify-center">
        <div className="relative" style={{ width: '120px', height: '200px' }}>
          <svg viewBox="0 0 120 200" fill="none" className="w-full h-full opacity-90">
            <ellipse cx="60" cy="24" rx="12" ry="13" fill="#1a1a2e" />
            <rect x="44" y="36" width="32" height="50" rx="4" fill="#1a1a2e" />
            <rect x="30" y="38" width="16" height="38" rx="4" fill="#1a1a2e" />
            <rect x="74" y="38" width="16" height="38" rx="4" fill="#1a1a2e" />
            <rect x="44" y="84" width="14" height="50" rx="4" fill="#1a1a2e" />
            <rect x="62" y="84" width="14" height="50" rx="4" fill="#1a1a2e" />
            <rect x="38" y="130" width="16" height="20" rx="3" fill="#1a1a2e" />
            <rect x="66" y="130" width="16" height="20" rx="3" fill="#1a1a2e" />
          </svg>
        </div>
      </div>

      <div ref={contentRef} className="relative z-10 max-w-6xl mx-auto px-6 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse-slow" />
            <span className="text-xs font-medium text-violet-300 tracking-wider uppercase">
              AI-Powered Learning Platform
            </span>
          </div>

          <h1 className="text-display font-bold text-primary mb-6 max-w-4xl">
            Transform Any <span className="violet-gradient-text">PDF</span>
            <br />Into Understanding.
          </h1>

          <p className="text-secondary text-lg max-w-xl mb-10 leading-relaxed">
            Upload your study materials and our AI transforms them into smart notes,
            flashcards, quizzes and personalized tutoring.
          </p>

          <div className="flex items-center gap-4 flex-wrap">
            <Link href="/sign-up" className="btn-primary">
              <Upload size={16} /> Upload PDF
            </Link>
            <button className="btn-ghost">
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
                <Play size={10} fill="currentColor" />
              </div>
              Watch Demo
            </button>
          </div>

          <div className="mt-12 flex flex-col gap-3">
            <p className="text-xs text-muted">Trusted by 10,000+ students worldwide</p>
            <div className="flex items-center gap-8 opacity-40">
              {['MIT', 'Stanford', 'NTU', 'Berkeley', 'Sydney'].map(uni => (
                <span key={uni} className="text-xs font-semibold tracking-wide text-secondary">{uni}</span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

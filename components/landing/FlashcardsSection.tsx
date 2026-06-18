"use client";

// components/landing/FlashcardsSection.tsx
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const SAMPLE_CARDS = [
  {
    front: "What is the Heisenberg Uncertainty Principle?",
    back: "It states that we cannot simultaneously know both the position and momentum of a particle with perfect accuracy. The more precisely we know one, the less precisely we can know the other.",
    difficulty: "medium",
  },
  {
    front: "Define wave-particle duality",
    back: "The concept that quantum entities (like electrons and photons) exhibit both wave-like and particle-like properties depending on how they are observed.",
    difficulty: "easy",
  },
  {
    front: "What is quantum superposition?",
    back: "A quantum system can exist in multiple states simultaneously until it is measured, at which point it collapses into one definite state.",
    difficulty: "hard",
  },
];

export function FlashcardsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [currentCard, setCurrentCard] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from([textRef.current, cardRef.current], {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const next = () => {
    setFlipped(false);
    setTimeout(() => setCurrentCard((c) => (c + 1) % SAMPLE_CARDS.length), 150);
  };
  const prev = () => {
    setFlipped(false);
    setTimeout(
      () => setCurrentCard((c) => (c - 1 + SAMPLE_CARDS.length) % SAMPLE_CARDS.length),
      150
    );
  };

  const card = SAMPLE_CARDS[currentCard];
  const difficultyColor = {
    easy: "text-emerald-400 bg-emerald-400/10",
    medium: "text-yellow-400 bg-yellow-400/10",
    hard: "text-red-400 bg-red-400/10",
  }[card.difficulty];

  return (
    <section ref={sectionRef} className="relative py-32 overflow-hidden">
      <div className="section-glow absolute top-1/2 left-0 -translate-x-1/3 -translate-y-1/2" />

      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
        {/* Interactive flashcard */}
        <div ref={cardRef} className="order-1 lg:order-none">
          {/* Card with flip animation */}
          <div
            className="relative cursor-pointer select-none"
            style={{ perspective: "1000px", height: "280px" }}
            onClick={() => setFlipped((f) => !f)}
          >
            <div
              className="absolute inset-0 transition-transform duration-500"
              style={{
                transformStyle: "preserve-3d",
                transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* Front */}
              <div
                className="absolute inset-0 rounded-2xl p-8 flex flex-col justify-between glass-card border border-white/10 shadow-float"
                style={{ backfaceVisibility: "hidden", background: "#0f0f1c" }}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${difficultyColor}`}>
                    {card.difficulty}
                  </span>
                  <RotateCcw size={14} className="text-muted" />
                </div>
                <p className="text-xl font-semibold text-primary leading-snug">
                  {card.front}
                </p>
                <p className="text-xs text-muted">Tap to reveal answer</p>
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 rounded-2xl p-8 flex flex-col justify-between border border-violet-500/20 shadow-float"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  background: "linear-gradient(135deg, #13101f, #0f0f1c)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-violet-400 font-medium">Answer</span>
                  <RotateCcw size={14} className="text-muted" />
                </div>
                <p className="text-sm text-secondary leading-relaxed">{card.back}</p>
                <p className="text-xs text-muted">Tap to flip back</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 px-2">
            <button
              className="w-8 h-8 rounded-full glass-card border border-white/8 flex items-center justify-center hover:border-white/15 transition-all"
              onClick={prev}
            >
              <ChevronLeft size={14} className="text-secondary" />
            </button>
            <span className="text-xs text-muted">
              {currentCard + 1} / {SAMPLE_CARDS.length} of 50
            </span>
            <button
              className="w-8 h-8 rounded-full glass-card border border-white/8 flex items-center justify-center hover:border-white/15 transition-all"
              onClick={next}
            >
              <ChevronRight size={14} className="text-secondary" />
            </button>
          </div>
        </div>

        {/* Text */}
        <div ref={textRef}>
          <div className="text-xs font-medium text-muted tracking-widest uppercase mb-4">
            03 — Smart Flashcards
          </div>
          <h2 className="text-title font-bold text-primary mb-4">
            Spaced Repetition
            <br />
            That Sticks.
          </h2>
          <p className="text-secondary leading-relaxed mb-8">
            AI-generated flashcards that adapt to your learning. Review less,
            remember more with intelligent scheduling.
          </p>
          <button className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors">
            Explore Flashcards <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}

"use client";

// components/landing/TutorSection.tsx
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Send, ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const MOCK_CONVERSATION = [
  {
    role: "user",
    content: "Why is quantum entanglement important?",
  },
  {
    role: "assistant",
    content:
      "Quantum entanglement is important because it shows that particles can be correlated in ways that classical physics can't explain.\n\nIt's the foundation for:\n• Quantum computing\n• Quantum cryptography\n• Teleportation\n• Advanced communication",
  },
  {
    role: "user",
    content: "Can you explain quantum computing further?",
  },
];

export function TutorSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<(HTMLDivElement | null)[]>([]);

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

      gsap.from(messagesRef.current, {
        opacity: 0,
        y: 10,
        duration: 0.4,
        stagger: 0.2,
        delay: 0.3,
        ease: "power2.out",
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
            04 — AI Tutor
          </div>
          <h2 className="text-title font-bold text-primary mb-4">
            Your Personal
            <br />
            Study Partner.
          </h2>
          <p className="text-secondary leading-relaxed mb-8">
            Ask anything. Get clear, step-by-step explanations tailored to
            your level. Your tutor knows your documents inside out.
          </p>
          <button className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors">
            Explore Tutor <ChevronRight size={14} />
          </button>
        </div>

        {/* Mock chat */}
        <div
          ref={cardRef}
          className="rounded-2xl overflow-hidden border border-white/8 shadow-float"
          style={{ background: "#0f0f1c" }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-white/6">
            <div className="w-6 h-6 rounded-lg bg-violet-600/20 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-violet-400" />
            </div>
            <span className="text-xs font-medium text-primary">
              NEXORA Tutor
            </span>
            <div className="ml-auto flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-xs text-muted">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="p-4 space-y-3 min-h-[260px]">
            {MOCK_CONVERSATION.map((msg, i) => (
              <div
                key={i}
                ref={(el) => { messagesRef.current[i] = el; }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-violet-600/20 text-violet-100 rounded-br-sm"
                      : "glass-card border border-white/6 text-secondary rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            <div className="flex justify-start">
              <div className="glass-card border border-white/6 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Input */}
          <div className="px-4 pb-4">
            <div className="flex items-center gap-2 glass-card border border-white/8 rounded-xl px-3 py-2">
              <input
                type="text"
                placeholder="Ask a follow up..."
                className="flex-1 bg-transparent text-xs text-secondary placeholder-muted outline-none"
                readOnly
              />
              <button className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
                <Send size={10} className="text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

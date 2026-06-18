'use client';

import { useEffect, useRef } from 'react';
import { RotateCcw, Lightbulb } from 'lucide-react';

interface FlashcardProps {
  front: string;
  back: string;
  hint: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  isFlipped: boolean;
  onFlip: () => void;
  cardIndex: number;
  total: number;
}

const DIFFICULTY_STYLE = {
  easy:   { label: 'Easy',   cls: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  medium: { label: 'Medium', cls: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
  hard:   { label: 'Hard',   cls: 'text-red-400 bg-red-400/10 border-red-400/20' },
};

export function Flashcard({ front, back, hint, difficulty, isFlipped, onFlip, cardIndex, total }: FlashcardProps) {
  const config = DIFFICULTY_STYLE[difficulty];

  return (
    <div className="w-full select-none" style={{ perspective: '1200px' }}>
      <div
        className="relative w-full cursor-pointer transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          minHeight: '320px',
        }}
        onClick={onFlip}
      >
        {/* FRONT */}
        <div
          className="absolute inset-0 rounded-3xl flex flex-col border border-white/8"
          style={{
            backfaceVisibility: 'hidden',
            background: 'linear-gradient(135deg, #0f0f1c 0%, #13131f 100%)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
          }}
        >
          <div className="flex items-center justify-between px-6 pt-5 pb-0">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${config.cls}`}>
              {config.label}
            </span>
            <span className="text-xs text-muted">{cardIndex + 1} / {total}</span>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-10 py-8">
            <p className="text-xl font-semibold text-primary text-center leading-snug">
              {front}
            </p>
          </div>

          <div className="px-6 pb-5 flex items-center justify-between">
            {hint ? (
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <Lightbulb size={11} />
                <span>{hint}</span>
              </div>
            ) : <div />}
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <kbd className="px-1.5 py-0.5 rounded bg-white/6 border border-white/8 font-mono text-[10px]">Space</kbd>
              <span>to flip</span>
            </div>
          </div>
        </div>

        {/* BACK */}
        <div
          className="absolute inset-0 rounded-3xl flex flex-col border border-violet-500/20"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(135deg, #110e1f 0%, #0f0f1c 100%)',
            boxShadow: '0 24px 60px rgba(124,58,237,0.15), 0 0 0 1px rgba(124,58,237,0.1)',
          }}
        >
          <div className="flex items-center justify-between px-6 pt-5 pb-0">
            <span className="text-xs font-medium text-violet-400 px-2.5 py-1 rounded-full bg-violet-400/10 border border-violet-400/20">
              Answer
            </span>
            <RotateCcw size={13} className="text-muted" />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-10 py-8">
            <p className="text-base text-secondary text-center leading-relaxed">
              {back}
            </p>
          </div>

          <div className="px-6 pb-5 text-center">
            <p className="text-xs text-muted">Rate how well you knew this</p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, RotateCcw, Trophy, RefreshCw } from 'lucide-react';
import { Flashcard } from './Flashcard';
import { ProgressTracker } from './ProgressTracker';
import { reviewFlashcard } from '@/app/actions/flashcards';
import type { Flashcard as FlashcardType, ReviewGrade } from '@/types';

interface StudyDeckProps {
  cards: FlashcardType[];
  deckTitle: string;
  onComplete?: () => void;
}

type GradeLabel = 'Again' | 'Hard' | 'Good' | 'Easy';

const GRADE_CONFIG: { label: GradeLabel; grade: ReviewGrade; cls: string; shortcut: string }[] = [
  { label: 'Again', grade: 1, cls: 'bg-red-500/15 text-red-400 border-red-500/25 hover:bg-red-500/25',     shortcut: '1' },
  { label: 'Hard',  grade: 2, cls: 'bg-orange-500/15 text-orange-400 border-orange-500/25 hover:bg-orange-500/25', shortcut: '2' },
  { label: 'Good',  grade: 4, cls: 'bg-blue-500/15 text-blue-400 border-blue-500/25 hover:bg-blue-500/25', shortcut: '3' },
  { label: 'Easy',  grade: 5, cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/25', shortcut: '4' },
];

interface SessionStats {
  total: number;
  reviewed: number;
  correct: number;
  incorrect: number;
  skipped: number;
  startTime: number;
}

export function StudyDeck({ cards, deckTitle, onComplete }: StudyDeckProps) {
  const [queue, setQueue] = useState<FlashcardType[]>(() => [...cards]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [grading, setGrading] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [stats, setStats] = useState<SessionStats>({
    total: cards.length,
    reviewed: 0,
    correct: 0,
    incorrect: 0,
    skipped: 0,
    startTime: Date.now(),
  });
  const [elapsedTick, setElapsedTick] = useState(0);

  const current = queue[currentIndex];

  // Tick timer
  useEffect(() => {
    const id = setInterval(() => setElapsedTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const goNext = useCallback(() => {
    if (currentIndex < queue.length - 1) {
      setCurrentIndex(i => i + 1);
      setIsFlipped(false);
    } else {
      setSessionDone(true);
    }
  }, [currentIndex, queue.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(i => i - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  const handleGrade = useCallback(async (grade: ReviewGrade) => {
    if (!current || grading || !isFlipped) return;
    setGrading(true);

    const isCorrect = grade >= 3;
    setStats(s => ({
      ...s,
      reviewed: s.reviewed + 1,
      correct: s.correct + (isCorrect ? 1 : 0),
      incorrect: s.incorrect + (!isCorrect ? 1 : 0),
    }));

    try {
      await reviewFlashcard(current.id, grade);
    } catch {
      toast.error('Failed to save review');
    }

    setGrading(false);
    goNext();
  }, [current, grading, isFlipped, goNext]);

  // Keyboard handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.key) {
        case ' ':
          e.preventDefault();
          setIsFlipped(f => !f);
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (!isFlipped) goNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          goPrev();
          break;
        case '1': handleGrade(1); break;
        case '2': handleGrade(2); break;
        case '3': handleGrade(4); break;
        case '4': handleGrade(5); break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isFlipped, goNext, goPrev, handleGrade]);

  const handleRestart = () => {
    setQueue([...cards]);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionDone(false);
    setStats({ total: cards.length, reviewed: 0, correct: 0, incorrect: 0, skipped: 0, startTime: Date.now() });
  };

  // Session complete screen
  if (sessionDone) {
    const accuracy = stats.reviewed > 0 ? Math.round((stats.correct / stats.reviewed) * 100) : 0;
    const elapsed = Math.floor((Date.now() - stats.startTime) / 1000);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;

    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] space-y-8 text-center">
        <div className="w-20 h-20 rounded-full bg-violet-600/20 flex items-center justify-center">
          <Trophy size={36} className="text-violet-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-primary mb-2">Session Complete</h2>
          <p className="text-secondary">{deckTitle}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
          {[
            { label: 'Cards Reviewed', val: stats.reviewed },
            { label: 'Accuracy',       val: `${accuracy}%` },
            { label: 'Time',           val: `${mins}:${String(secs).padStart(2,'0')}` },
          ].map(({ label, val }) => (
            <div key={label} className="glass-card rounded-2xl p-4 border border-white/7">
              <p className="text-xl font-bold text-violet-400">{val}</p>
              <p className="text-xs text-muted mt-1">{label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={handleRestart} className="btn-ghost flex items-center gap-2">
            <RefreshCw size={14} /> Study Again
          </button>
          {onComplete && (
            <button onClick={onComplete} className="btn-primary">
              Done
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="space-y-6">
      {/* Progress */}
      <ProgressTracker stats={{ ...stats, total: queue.length }} />

      {/* Card */}
      <Flashcard
        front={current.front}
        back={current.back}
        hint={current.hint}
        difficulty={current.difficulty}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped(f => !f)}
        cardIndex={currentIndex}
        total={queue.length}
      />

      {/* Grading buttons — only when flipped */}
      {isFlipped && (
        <div className="grid grid-cols-4 gap-2">
          {GRADE_CONFIG.map(({ label, grade, cls, shortcut }) => (
            <button
              key={label}
              onClick={() => handleGrade(grade)}
              disabled={grading}
              className={`py-3 rounded-xl text-sm font-medium border transition-all disabled:opacity-50 ${cls}`}
            >
              <span className="block">{label}</span>
              <kbd className="text-[10px] opacity-50 font-mono">{shortcut}</kbd>
            </button>
          ))}
        </div>
      )}

      {/* Nav */}
      <div className="flex items-center justify-between">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass-card border border-white/7 text-sm text-secondary hover:text-primary hover:border-white/12 transition-all disabled:opacity-30"
        >
          <ChevronLeft size={15} />
          <kbd className="text-[10px] font-mono opacity-50">←</kbd>
        </button>

        {!isFlipped && (
          <button
            onClick={() => setIsFlipped(true)}
            className="flex items-center gap-2 px-6 py-2 rounded-xl bg-violet-600/15 border border-violet-500/25 text-sm text-violet-300 hover:bg-violet-600/25 transition-all"
          >
            <RotateCcw size={13} />
            Flip <kbd className="text-[10px] font-mono opacity-50 ml-1">Space</kbd>
          </button>
        )}

        <button
          onClick={goNext}
          disabled={currentIndex === queue.length - 1}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass-card border border-white/7 text-sm text-secondary hover:text-primary hover:border-white/12 transition-all disabled:opacity-30"
        >
          <kbd className="text-[10px] font-mono opacity-50">→</kbd>
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Keyboard hint */}
      <p className="text-center text-xs text-muted">
        After flipping: <kbd className="px-1 rounded bg-white/6 font-mono">1</kbd> Again &nbsp;
        <kbd className="px-1 rounded bg-white/6 font-mono">2</kbd> Hard &nbsp;
        <kbd className="px-1 rounded bg-white/6 font-mono">3</kbd> Good &nbsp;
        <kbd className="px-1 rounded bg-white/6 font-mono">4</kbd> Easy
      </p>
    </div>
  );
}

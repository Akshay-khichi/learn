'use client';

import { Trophy, Target, Clock, RefreshCw, BookOpen } from 'lucide-react';
import Link from 'next/link';

interface Result {
  questionId: string;
  correct: boolean;
  explanation: string;
}

interface QuizResultsProps {
  score: number;
  total: number;
  timeTakenSeconds: number;
  results: Result[];
  documentId: string;
  onRetry: () => void;
}

export function QuizResults({ score, total, timeTakenSeconds, documentId, onRetry }: QuizResultsProps) {
  const pct = Math.round((score / total) * 100);
  const mins = Math.floor(timeTakenSeconds / 60);
  const secs = timeTakenSeconds % 60;

  const grade =
    pct >= 90 ? { label: 'Excellent',   color: 'text-emerald-400', glow: 'rgba(16,185,129,0.2)' } :
    pct >= 75 ? { label: 'Good',         color: 'text-blue-400',    glow: 'rgba(59,130,246,0.2)' } :
    pct >= 60 ? { label: 'Needs Work',   color: 'text-yellow-400',  glow: 'rgba(245,158,11,0.2)' } :
                { label: 'Keep Studying',color: 'text-red-400',     glow: 'rgba(239,68,68,0.2)' };

  return (
    <div className="flex flex-col items-center text-center space-y-8 py-8">
      {/* Trophy */}
      <div
        className="w-24 h-24 rounded-full flex items-center justify-center"
        style={{ background: `radial-gradient(circle, ${grade.glow}, transparent 70%)` }}
      >
        <Trophy size={40} className={grade.color} />
      </div>

      <div>
        <p className="text-xs text-muted uppercase tracking-widest mb-2">{grade.label}</p>
        <p className="text-6xl font-black text-primary tracking-tight">{pct}<span className="text-2xl text-muted">%</span></p>
        <p className="text-sm text-muted mt-1">{score} of {total} correct</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
        {[
          { icon: Target, label: 'Score',     val: `${score}/${total}`,                    color: grade.color },
          { icon: Trophy, label: 'Grade',     val: grade.label,                             color: grade.color },
          { icon: Clock,  label: 'Time',      val: `${mins}:${String(secs).padStart(2,'0')}`, color: 'text-blue-400' },
        ].map(({ icon: Icon, label, val, color }) => (
          <div key={label} className="glass-card rounded-2xl p-4 border border-white/7">
            <Icon size={15} className={`${color} mx-auto mb-2`} />
            <p className={`text-sm font-bold ${color}`}>{val}</p>
            <p className="text-[10px] text-muted mt-1 uppercase tracking-wide">{label}</p>
          </div>
        ))}
      </div>

      {/* Score ring */}
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90">
          <circle cx="64" cy="64" r="54" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <circle
            cx="64" cy="64" r="54"
            fill="none"
            stroke="#7c3aed"
            strokeWidth="8"
            strokeDasharray={2 * Math.PI * 54}
            strokeDashoffset={2 * Math.PI * 54 * (1 - pct / 100)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-primary">{pct}%</span>
          <span className="text-[10px] text-muted">Mastery</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button onClick={onRetry} className="btn-ghost flex items-center gap-2">
          <RefreshCw size={14} /> Retry Quiz
        </button>
        <Link
          href={`/dashboard/flashcards?doc=${documentId}`}
          className="btn-primary flex items-center gap-2"
        >
          <BookOpen size={14} /> Study Flashcards
        </Link>
      </div>
    </div>
  );
}

'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuizQuestion as QuizQuestionType, QuizOption } from '@/types';

interface QuizQuestionProps {
  question: QuizQuestionType;
  selected: string | null;
  submitted: boolean;
  onSelect: (optionId: string) => void;
  index: number;
  total: number;
}

export function QuizQuestion({ question, selected, submitted, onSelect, index, total }: QuizQuestionProps) {
  const isCorrect = (optId: string) => submitted && optId === question.correct_option_id;
  const isWrong   = (optId: string) => submitted && optId === selected && optId !== question.correct_option_id;
  const isAnswer  = (optId: string) => submitted && optId === question.correct_option_id;

  const optionStyle = (opt: QuizOption) => {
    const base = 'flex items-start gap-3 w-full px-4 py-3.5 rounded-xl border text-sm text-left transition-all';
    if (!submitted) {
      if (selected === opt.id) {
        return `${base} bg-violet-600/15 border-violet-500/40 text-violet-200`;
      }
      return `${base} glass-card border-white/7 text-secondary hover:border-white/15 hover:text-primary cursor-pointer`;
    }
    if (isCorrect(opt.id)) return `${base} bg-emerald-500/15 border-emerald-500/30 text-emerald-300`;
    if (isWrong(opt.id))   return `${base} bg-red-500/15 border-red-500/30 text-red-300`;
    return `${base} glass-card border-white/5 text-muted`;
  };

  return (
    <div className="space-y-6">
      {/* Question header */}
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-violet-600/20 flex items-center justify-center text-xs font-bold text-violet-400">
          {index + 1}
        </span>
        <p className="text-base font-medium text-primary leading-snug pt-0.5">
          {question.question}
        </p>
      </div>

      {/* Options */}
      <div className="space-y-2.5">
        {question.options.map(opt => (
          <button
            key={opt.id}
            className={optionStyle(opt)}
            onClick={() => !submitted && onSelect(opt.id)}
            disabled={submitted}
          >
            <span className={`flex-shrink-0 w-6 h-6 rounded-full border text-xs font-semibold flex items-center justify-center mt-0.5 ${
              submitted && isAnswer(opt.id)
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : submitted && isWrong(opt.id)
                ? 'bg-red-500 border-red-500 text-white'
                : selected === opt.id
                ? 'bg-violet-600 border-violet-600 text-white'
                : 'border-white/20 text-muted'
            }`}>
              {opt.id}
            </span>
            <span className="flex-1">{opt.text}</span>
            {submitted && isAnswer(opt.id) && <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />}
            {submitted && isWrong(opt.id)  && <XCircle     size={16} className="text-red-400 flex-shrink-0 mt-0.5" />}
          </button>
        ))}
      </div>

      {/* Explanation */}
      {submitted && question.explanation && (
        <div className="p-4 rounded-xl border border-white/8 bg-white/2">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Explanation</p>
          <p className="text-sm text-secondary leading-relaxed">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}

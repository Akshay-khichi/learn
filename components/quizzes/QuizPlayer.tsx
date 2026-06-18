'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Clock, Send } from 'lucide-react';
import { QuizQuestion } from './QuizQuestion';
import { QuizResults } from './QuizResults';
import { submitQuizAttempt } from '@/app/actions/quiz';
import type { QuizWithQuestions } from '@/types';

interface QuizPlayerProps {
  quiz: QuizWithQuestions;
  documentId: string;
}

export function QuizPlayer({ quiz, documentId }: QuizPlayerProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<{ score: number; total: number; timeTakenSeconds: number; results: { questionId: string; correct: boolean; explanation: string }[] } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const startTimeRef = useRef(Date.now());

  const questions = quiz.questions;
  const current = questions[currentIndex];
  const totalAnswered = Object.keys(answers).length;
  const progressPct = Math.round((totalAnswered / questions.length) * 100);

  // Timer
  useEffect(() => {
    if (results) return;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000)), 1000);
    return () => clearInterval(id);
  }, [results]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;

  const handleSelect = (optId: string) => {
    if (showFeedback) return;
    setAnswers(prev => ({ ...prev, [current.id]: optId }));
    // Instant feedback per question
    setShowFeedback(true);
    setTimeout(() => {
      setShowFeedback(false);
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(i => i + 1);
      }
    }, 1200);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    const unanswered = questions.filter(q => !answers[q.id]).length;
    if (unanswered > 0 && !confirm(`${unanswered} question(s) unanswered. Submit anyway?`)) return;

    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);

    const result = await submitQuizAttempt(quiz.id, answers, timeTaken);
    if (!result.success) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }

    setResults({
      score: result.data.attempt.score,
      total: result.data.attempt.total_questions,
      timeTakenSeconds: timeTaken,
      results: result.data.results,
    });
    setSubmitting(false);
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
    setResults(null);
    setElapsed(0);
    setShowFeedback(false);
    startTimeRef.current = Date.now();
  };

  if (results) {
    return (
      <QuizResults
        score={results.score}
        total={results.total}
        timeTakenSeconds={results.timeTakenSeconds}
        results={results.results}
        documentId={documentId}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex items-center gap-4">
        {/* Progress bar */}
        <div className="flex-1 h-2 rounded-full bg-white/6 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%`, background: 'linear-gradient(90deg, #7c3aed, #5d5fef)' }}
          />
        </div>
        {/* Timer */}
        <div className="flex items-center gap-1.5 text-sm text-muted flex-shrink-0">
          <Clock size={13} />
          {formatTime(elapsed)}
        </div>
        <span className="text-xs text-muted flex-shrink-0">
          {totalAnswered}/{questions.length}
        </span>
      </div>

      {/* Question navigator dots */}
      <div className="flex gap-1.5 flex-wrap">
        {questions.map((q, i) => (
          <button
            key={q.id}
            onClick={() => { setCurrentIndex(i); setShowFeedback(false); }}
            className={`w-6 h-6 rounded-md text-[10px] font-semibold transition-all ${
              i === currentIndex
                ? 'bg-violet-600 text-white scale-110'
                : answers[q.id]
                ? 'bg-violet-600/30 text-violet-300'
                : 'bg-white/6 text-muted hover:bg-white/10'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Current question */}
      <div className="glass-card rounded-2xl p-6 border border-white/7">
        <QuizQuestion
          question={current}
          selected={answers[current.id] ?? null}
          submitted={showFeedback}
          onSelect={handleSelect}
          index={currentIndex}
          total={questions.length}
        />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setCurrentIndex(i => Math.max(0, i - 1)); setShowFeedback(false); }}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card border border-white/7 text-sm text-secondary hover:text-primary disabled:opacity-30 transition-all"
        >
          <ChevronLeft size={15} /> Prev
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            onClick={() => { setCurrentIndex(i => i + 1); setShowFeedback(false); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card border border-white/7 text-sm text-secondary hover:text-primary transition-all"
          >
            Next <ChevronRight size={15} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary flex items-center gap-2 disabled:opacity-60"
          >
            <Send size={14} />
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>
    </div>
  );
}

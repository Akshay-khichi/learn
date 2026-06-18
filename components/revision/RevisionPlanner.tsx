'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { getRevisionPlan } from '@/app/actions/revision';
import { TopicPriorityList } from './TopicPriorityList';
import { Clock, BookOpen, HelpCircle, Lightbulb, Target, Loader2, Calendar } from 'lucide-react';
import type { RevisionPlan } from '@/types';

const RESOURCE_ICON: Record<string, typeof Clock> = {
  'Notes': BookOpen,
  'Flashcards': Target,
  'Quiz': HelpCircle,
  'AI Tutor': Lightbulb,
};

interface RevisionPlannerProps {
  documentId: string;
}

export function RevisionPlanner({ documentId }: RevisionPlannerProps) {
  const [days, setDays] = useState<number>(7);
  const [plan, setPlan] = useState<RevisionPlan | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    startTransition(async () => {
      const result = await getRevisionPlan(documentId, days);
      if (result.success) {
        setPlan(result.data);
        toast.success('Revision plan generated');
      } else {
        toast.error(result.error);
      }
    });
  };

  const daysOptions = [3, 5, 7, 14, 21, 30];

  return (
    <div className="space-y-6">
      {/* Exam countdown configurator */}
      <div className="glass-card rounded-2xl p-6 border border-white/7">
        <div className="flex items-center gap-3 mb-4">
          <Calendar size={18} className="text-violet-400" />
          <h3 className="font-semibold text-primary">Exam Countdown</h3>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {daysOptions.map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                days === d
                  ? 'bg-violet-600/20 border-violet-500/40 text-violet-300'
                  : 'glass-card border-white/7 text-secondary hover:border-white/15'
              }`}
            >
              {d} days
            </button>
          ))}
          <input
            type="number"
            min={1}
            max={365}
            value={days}
            onChange={e => setDays(Math.max(1, Math.min(365, parseInt(e.target.value) || 7)))}
            className="w-20 px-3 py-1.5 rounded-lg text-sm glass-card border border-white/7 text-secondary bg-transparent outline-none focus:border-violet-500/40"
            placeholder="Days"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div
              className="flex items-baseline gap-2"
            >
              <span className="text-5xl font-black violet-gradient-text">{days}</span>
              <span className="text-secondary">days until exam</span>
            </div>
            <p className="text-xs text-muted mt-1">
              Exam date: {new Date(Date.now() + days * 86400000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isPending}
            className="btn-primary flex items-center gap-2 disabled:opacity-60"
          >
            {isPending
              ? <><Loader2 size={14} className="animate-spin" /> Generating...</>
              : <><Target size={14} /> Generate Plan</>
            }
          </button>
        </div>
      </div>

      {/* Generated plan */}
      {plan && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* Important topics */}
          <div className="glass-card rounded-2xl p-5 border border-white/7">
            <div className="flex items-center gap-2 mb-4">
              <Target size={15} className="text-red-400" />
              <h3 className="font-semibold text-primary text-sm">Important Topics</h3>
            </div>
            <TopicPriorityList topics={plan.importantTopics} />
          </div>

          {/* Revision path */}
          <div className="glass-card rounded-2xl p-5 border border-white/7">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={15} className="text-blue-400" />
              <h3 className="font-semibold text-primary text-sm">Revision Path</h3>
            </div>
            <div className="space-y-2">
              {plan.revisionPath.map((step, i) => {
                const Icon = RESOURCE_ICON[step.resource] ?? Clock;
                return (
                  <div key={i} className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-600/20 border border-violet-500/20 flex items-center justify-center text-[10px] font-bold text-violet-400 mt-0.5">
                      {step.step}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-primary">{step.activity}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Icon size={11} className="text-muted" />
                        <span className="text-xs text-muted">{step.duration} · {step.resource}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expected questions */}
          <div className="glass-card rounded-2xl p-5 border border-white/7">
            <div className="flex items-center gap-2 mb-4">
              <HelpCircle size={15} className="text-yellow-400" />
              <h3 className="font-semibold text-primary text-sm">Expected Questions</h3>
            </div>
            <div className="space-y-2.5">
              {plan.expectedQuestions.map((q, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center text-[10px] font-bold text-yellow-400 flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-secondary leading-snug">{q}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick tips */}
          <div className="glass-card rounded-2xl p-5 border border-white/7">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb size={15} className="text-emerald-400" />
              <h3 className="font-semibold text-primary text-sm">Quick Tips</h3>
            </div>
            <div className="space-y-2.5">
              {plan.quickTips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0 mt-1.5" />
                  <p className="text-sm text-secondary leading-snug">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!plan && !isPending && (
        <div className="glass-card rounded-2xl p-12 text-center border border-white/5">
          <Target size={28} className="text-muted mx-auto mb-3" />
          <p className="text-secondary text-sm">Set your exam date and generate a personalized revision plan.</p>
        </div>
      )}
    </div>
  );
}

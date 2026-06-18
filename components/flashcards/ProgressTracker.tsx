'use client';

import { CheckCircle2, XCircle, Clock, Zap } from 'lucide-react';

interface SessionStats {
  total: number;
  reviewed: number;
  correct: number;
  incorrect: number;
  skipped: number;
  startTime: number;
}

interface ProgressTrackerProps {
  stats: SessionStats;
}

export function ProgressTracker({ stats }: ProgressTrackerProps) {
  const pct = stats.total > 0 ? Math.round((stats.reviewed / stats.total) * 100) : 0;
  const accuracy = stats.reviewed > 0 ? Math.round((stats.correct / stats.reviewed) * 100) : 0;
  const elapsed = Math.floor((Date.now() - stats.startTime) / 1000);
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;

  return (
    <div className="w-full space-y-3">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-white/6 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #7c3aed, #5d5fef)',
            }}
          />
        </div>
        <span className="text-xs text-muted w-10 text-right">{pct}%</span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { icon: CheckCircle2, label: 'Correct',  val: stats.correct,   color: 'text-emerald-400' },
          { icon: XCircle,      label: 'Missed',   val: stats.incorrect, color: 'text-red-400' },
          { icon: Zap,          label: 'Accuracy', val: `${accuracy}%`,  color: 'text-violet-400' },
          { icon: Clock,        label: 'Time',     val: `${mins}:${String(secs).padStart(2,'0')}`, color: 'text-blue-400' },
        ].map(({ icon: Icon, label, val, color }) => (
          <div key={label} className="glass-card rounded-xl p-3 text-center border border-white/5">
            <Icon size={13} className={`${color} mx-auto mb-1`} />
            <p className={`text-sm font-bold ${color}`}>{val}</p>
            <p className="text-[10px] text-muted uppercase tracking-wide">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

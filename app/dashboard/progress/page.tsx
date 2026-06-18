import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabaseAdmin } from '@/lib/db/supabase';
import { TrendingUp, BookOpen, Layers, CheckSquare, MessageSquare, Target } from 'lucide-react';
import type { Progress, Document } from '@/types';

interface ProgressWithDocument extends Progress {
  document: Pick<Document, 'id' | 'title' | 'subject'> | null;
}

function MasteryBar({ pct }: { pct: number }) {
  const color =
    pct >= 80 ? '#10b981' :
    pct >= 50 ? '#3b82f6' :
    pct >= 25 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-white/6 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-medium w-8 text-right" style={{ color }}>{pct}%</span>
    </div>
  );
}

export default async function ProgressPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: dbUser } = await supabaseAdmin
    .from('users').select('id').eq('clerk_id', userId).single();
  if (!dbUser) redirect('/dashboard');

  const { data: progressRows } = await supabaseAdmin
    .from('progress')
    .select(`
      *,
      documents!inner (id, title, subject)
    `)
    .eq('user_id', dbUser.id)
    .order('last_activity_at', { ascending: false });

  const rows = (progressRows ?? []) as ProgressWithDocument[];

  const overall = rows.length > 0
    ? Math.round(rows.reduce((s, r) => s + r.mastery_percentage, 0) / rows.length)
    : 0;

  const totalMessages = rows.reduce((s, r) => s + r.tutor_messages, 0);
  const masteredCards = rows.reduce((s, r) => s + r.flashcards_completed, 0);
  const totalCards    = rows.reduce((s, r) => s + r.flashcards_total, 0);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Progress</h1>
        <p className="text-secondary text-sm mt-1">Your learning journey across all documents.</p>
      </div>

      {/* Overall stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp,    label: 'Overall Mastery',    val: `${overall}%`,      color: 'text-violet-400'  },
          { icon: Layers,        label: 'Cards Mastered',     val: `${masteredCards}/${totalCards}`, color: 'text-emerald-400' },
          { icon: MessageSquare, label: 'Tutor Messages',     val: totalMessages,       color: 'text-blue-400'    },
          { icon: Target,        label: 'Docs in Progress',   val: rows.length,         color: 'text-yellow-400'  },
        ].map(({ icon: Icon, label, val, color }) => (
          <div key={label} className="glass-card rounded-2xl p-5 border border-white/7">
            <Icon size={16} className={`${color} mb-3`} />
            <p className={`text-2xl font-bold ${color}`}>{val}</p>
            <p className="text-xs text-muted mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Per-document progress */}
      {rows.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-white/5">
          <TrendingUp size={28} className="text-muted mx-auto mb-3" />
          <p className="text-secondary text-sm">No progress tracked yet. Start studying to see your progress here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-semibold text-primary text-sm">Per Document</h2>
          {rows.map(row => {
            const doc = row.document as { id: string; title: string; subject?: string } | null;
            if (!doc) return null;
            return (
              <div key={row.id} className="glass-card rounded-2xl p-5 border border-white/7">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-primary truncate">{doc.title}</p>
                    <p className="text-xs text-muted mt-0.5">
                      Last active {new Date(row.last_activity_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-violet-400 flex-shrink-0">{row.mastery_percentage}%</span>
                </div>

                <MasteryBar pct={row.mastery_percentage} />

                <div className="grid grid-cols-4 gap-2 mt-3">
                  {[
                    { icon: BookOpen,      label: 'Notes',     val: row.notes_read ? '✓' : '—',   color: row.notes_read ? 'text-emerald-400' : 'text-muted' },
                    { icon: Layers,        label: 'Cards',     val: `${row.flashcards_completed}/${row.flashcards_total}`, color: 'text-blue-400' },
                    { icon: CheckSquare,   label: 'Quiz',      val: row.quiz_best_score != null ? `${row.quiz_best_score}%` : '—', color: 'text-yellow-400' },
                    { icon: MessageSquare, label: 'Tutor',     val: row.tutor_messages > 0 ? row.tutor_messages : '—', color: 'text-violet-400' },
                  ].map(({ icon: Icon, label, val, color }) => (
                    <div key={label} className="text-center py-2 rounded-xl bg-white/2">
                      <p className={`text-xs font-semibold ${color}`}>{val}</p>
                      <p className="text-[9px] text-muted uppercase tracking-wide mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

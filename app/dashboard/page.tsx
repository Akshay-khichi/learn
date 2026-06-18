import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabaseAdmin } from '@/lib/db/supabase';
import { DocumentCard } from '@/components/dashboard/DocumentCard';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { UploadDropzone } from '@/components/dashboard/UploadDropzone';
import type { DashboardStats, DocumentWithProgress } from '@/types';

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { data: dbUser } = await supabaseAdmin
    .from('users')
    .select('id, full_name, credits_used, credits_limit')
    .eq('clerk_id', userId)
    .single();

  if (!dbUser) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted text-sm">Setting up your account…</p>
      </div>
    );
  }

  // Fetch documents with progress join
  const { data: documents } = await supabaseAdmin
    .from('documents')
    .select(`
      *,
      progress (
        mastery_percentage, notes_read, flashcards_completed,
        flashcards_total, quiz_best_score, quiz_attempts,
        tutor_messages, last_activity_at
      )
    `)
    .eq('user_id', dbUser.id)
    .order('created_at', { ascending: false })
    .limit(6);

  // Efficient counts — head: true avoids returning row data
  const [notesRes, flashcardRes, quizRes, progressRes] = await Promise.all([
    supabaseAdmin.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', dbUser.id),
    supabaseAdmin.from('flashcard_decks').select('*', { count: 'exact', head: true }).eq('user_id', dbUser.id),
    supabaseAdmin.from('quizzes').select('*', { count: 'exact', head: true }).eq('user_id', dbUser.id),
    supabaseAdmin.from('progress').select('mastery_percentage').eq('user_id', dbUser.id),
  ]);

  const progressRows = progressRes.data ?? [];
  const averageMastery =
    progressRows.length > 0
      ? Math.round(
          progressRows.reduce((sum, r) => sum + (r.mastery_percentage ?? 0), 0) /
            progressRows.length
        )
      : 0;

  // Flatten progress join (Supabase returns array for 1:many even with single match)
  const docs = (documents ?? []).map((d: Record<string, unknown>) => ({
    ...d,
    progress: Array.isArray(d.progress) && d.progress.length > 0 ? d.progress[0] : null,
  })) as DocumentWithProgress[];

  const stats: DashboardStats = {
    documentsCount:  docs.length,
    notesCount:      notesRes.count      ?? 0,
    flashcardsCount: flashcardRes.count  ?? 0,
    quizzesCount:    quizRes.count       ?? 0,
    averageMastery,
    creditsUsed:     dbUser.credits_used,
    creditsLimit:    dbUser.credits_limit,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Overview</h1>
        <p className="text-secondary text-sm mt-1">Your learning progress at a glance.</p>
      </div>

      <StatsGrid stats={stats} />

      {docs.length === 0 && (
        <div className="glass-card border border-white/7 rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-violet-600/20 flex items-center justify-center mx-auto mb-4">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <h3 className="font-semibold text-primary mb-2">Upload your first PDF</h3>
          <p className="text-sm text-muted mb-6 max-w-xs mx-auto">
            Our AI transforms any study material into notes, flashcards, and quizzes in under 90 seconds.
          </p>
          <UploadDropzone />
        </div>
      )}

      {docs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-primary">Recent Documents</h2>
            <a href="/dashboard/documents" className="text-sm text-violet-400 hover:text-violet-300 transition-colors">
              View all →
            </a>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map(doc => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

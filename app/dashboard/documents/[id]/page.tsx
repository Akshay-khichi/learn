import { auth } from '@clerk/nextjs/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/db/supabase';
import { getNotesByDocument } from '@/app/actions/notes';
import { getDeckByDocument } from '@/app/actions/flashcards';
import { getQuizByDocument } from '@/app/actions/quiz';
import { createChatSession } from '@/app/actions/tutor';
import type { ChatSession } from '@/types';
import { NotesViewer } from '@/components/dashboard/NotesViewer';
import { StudyDeck } from '@/components/flashcards/StudyDeck';
import { QuizPlayer } from '@/components/quizzes/QuizPlayer';
import { TutorChat } from '@/components/tutor/TutorChat';
import { FileText, BookOpen, Layers, CheckSquare, MessageSquare, AlertCircle, Loader2 } from 'lucide-react';
import type { Document } from '@/types';

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

const TABS = [
  { id: 'notes',      label: 'Notes',      icon: BookOpen     },
  { id: 'flashcards', label: 'Flashcards', icon: Layers       },
  { id: 'quiz',       label: 'Quiz',       icon: CheckSquare  },
  { id: 'tutor',      label: 'AI Tutor',   icon: MessageSquare },
] as const;

type TabId = typeof TABS[number]['id'];

export default async function DocumentDetailPage({ params, searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { id: documentId } = await params;
  const { tab = 'notes' } = await searchParams;
  const activeTab = (TABS.some(t => t.id === tab) ? tab : 'notes') as TabId;

  // Get DB user
  const { data: dbUser } = await supabaseAdmin
    .from('users').select('id').eq('clerk_id', userId).single();
  if (!dbUser) redirect('/dashboard');

  // Get document
  const { data: doc, error: docError } = await supabaseAdmin
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', dbUser.id)
    .single();

  if (docError || !doc) notFound();

  const document = doc as Document;

  // Load active tab data in parallel
  const [notesResult, deckResult, quizResult, sessionResult] = await Promise.all([
    activeTab === 'notes'      ? getNotesByDocument(documentId) : Promise.resolve(null),
    activeTab === 'flashcards' ? getDeckByDocument(documentId)  : Promise.resolve(null),
    activeTab === 'quiz'       ? getQuizByDocument(documentId)  : Promise.resolve(null),
    activeTab === 'tutor'      ? createChatSession(documentId)  : Promise.resolve(null),
  ]);

  const formatSize = (b: number) => `${(b / 1024 / 1024).toFixed(1)} MB`;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Document header */}
      <div className="glass-card rounded-2xl p-5 border border-white/7">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-violet-600/15 flex items-center justify-center flex-shrink-0">
            <FileText size={20} className="text-violet-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold text-primary tracking-tight leading-snug">{document.title}</h1>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="text-xs text-muted">{document.file_name}</span>
              {document.page_count && <span className="text-xs text-muted">{document.page_count} pages</span>}
              <span className="text-xs text-muted">{formatSize(document.file_size)}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                document.status === 'ready'
                  ? 'bg-emerald-400/10 text-emerald-400'
                  : document.status === 'processing'
                  ? 'bg-yellow-400/10 text-yellow-400'
                  : 'bg-red-400/10 text-red-400'
              }`}>
                {document.status}
              </span>
            </div>
            {document.summary && (
              <p className="text-sm text-secondary mt-2 leading-relaxed line-clamp-2">{document.summary}</p>
            )}
          </div>
        </div>
      </div>

      {/* Processing state */}
      {document.status === 'processing' && (
        <div className="glass-card rounded-2xl p-8 text-center border border-yellow-400/15 bg-yellow-400/5">
          <Loader2 size={24} className="text-yellow-400 animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-primary">AI is processing your document</p>
          <p className="text-xs text-muted mt-1">Notes, flashcards and quiz will be ready shortly. Refresh to check.</p>
        </div>
      )}

      {document.status === 'error' && (
        <div className="glass-card rounded-2xl p-8 text-center border border-red-400/15 bg-red-400/5">
          <AlertCircle size={24} className="text-red-400 mx-auto mb-3" />
          <p className="text-sm font-medium text-primary">Processing failed</p>
          {document.error_message && (
            <p className="text-xs text-muted mt-1">{document.error_message}</p>
          )}
        </div>
      )}

      {/* Tabs */}
      {document.status === 'ready' && (
        <>
          <div className="flex gap-1 border-b border-white/6 overflow-x-auto">
            {TABS.map(t => {
              const Icon = t.icon;
              return (
                <Link
                  key={t.id}
                  href={`/dashboard/documents/${documentId}?tab=${t.id}`}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all border-b-2 whitespace-nowrap ${
                    activeTab === t.id
                      ? 'text-violet-300 border-violet-500'
                      : 'text-muted border-transparent hover:text-secondary'
                  }`}
                >
                  <Icon size={13} />
                  {t.label}
                </Link>
              );
            })}
          </div>

          {/* Tab content */}
          <div>
            {activeTab === 'notes' && (
              notesResult?.success
                ? <NotesViewer note={notesResult.data} documentId={documentId} />
                : <EmptyState message="Notes not available." />
            )}

            {activeTab === 'flashcards' && (
              deckResult?.success && deckResult.data.flashcards.length > 0
                ? <StudyDeck cards={deckResult.data.flashcards} deckTitle={deckResult.data.title} />
                : <EmptyState message="Flashcards not available." />
            )}

            {activeTab === 'quiz' && (
              quizResult?.success && quizResult.data.questions.length > 0
                ? <QuizPlayer quiz={quizResult.data} documentId={documentId} />
                : <EmptyState message="Quiz not available." />
            )}

            {activeTab === 'tutor' && (
              sessionResult?.success
                ? <TutorChat session={sessionResult.data as ChatSession} documentTitle={document.title} />
                : <EmptyState message="Could not start tutor session." />
            )}
          </div>
        </>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="glass-card rounded-2xl p-12 text-center">
      <p className="text-muted text-sm">{message}</p>
    </div>
  );
}

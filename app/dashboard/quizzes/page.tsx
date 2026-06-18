import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getQuizByDocument } from '@/app/actions/quiz';
import { getUserDocuments } from '@/app/actions/documents';
import { QuizPlayer } from '@/components/quizzes/QuizPlayer';
import { DocumentSelector } from '@/components/dashboard/DocumentSelector';
import { CheckSquare } from 'lucide-react';

interface Props {
  searchParams: Promise<{ doc?: string }>;
}

export default async function QuizzesPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { doc: docId } = await searchParams;

  const [docsResult, quizResult] = await Promise.all([
    getUserDocuments(),
    docId ? getQuizByDocument(docId) : Promise.resolve(null),
  ]);

  const documents = docsResult.success ? docsResult.data.filter(d => d.status === 'ready') : [];
  const quiz = quizResult?.success ? quizResult.data : null;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Quizzes</h1>
          <p className="text-secondary text-sm mt-1">
            {quiz ? `${quiz.question_count} questions · ${quiz.difficulty}` : 'Test your knowledge'}
          </p>
        </div>
        <DocumentSelector documents={documents} selected={docId} basePath="/dashboard/quizzes" />
      </div>

      {!docId && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <CheckSquare size={32} className="text-muted mx-auto mb-4" />
          <p className="text-secondary text-sm">Select a document to start a quiz.</p>
        </div>
      )}

      {docId && !quiz && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <p className="text-muted text-sm">Quiz not available. Document may still be processing.</p>
        </div>
      )}

      {quiz && quiz.questions.length === 0 && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <p className="text-muted text-sm">No questions generated for this document.</p>
        </div>
      )}

      {quiz && quiz.questions.length > 0 && (
        <QuizPlayer quiz={quiz} documentId={docId!} />
      )}
    </div>
  );
}

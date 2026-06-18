import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { createChatSession, getChatSessions } from '@/app/actions/tutor';
import { getUserDocuments, getDocument } from '@/app/actions/documents';
import { TutorChat } from '@/components/tutor/TutorChat';
import { DocumentSelector } from '@/components/dashboard/DocumentSelector';
import { MessageSquare } from 'lucide-react';
import type { ChatSession } from '@/types';

interface Props {
  searchParams: Promise<{ doc?: string; session?: string }>;
}

export default async function TutorPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { doc: docId, session: sessionId } = await searchParams;

  const [docsResult, docResult] = await Promise.all([
    getUserDocuments(),
    docId ? getDocument(docId) : Promise.resolve(null),
  ]);

  const documents = docsResult.success
    ? docsResult.data.filter(d => d.status === 'ready')
    : [];
  const doc = docResult?.success ? docResult.data : null;

  // Explicitly typed — TutorChat requires ChatSession (not null)
  let activeSession: ChatSession | null = null;

  if (doc) {
    if (sessionId) {
      const sessionsResult = await getChatSessions(doc.id);
      if (sessionsResult.success) {
        activeSession = sessionsResult.data.find(s => s.id === sessionId) ?? null;
      }
    }

    // No valid session found — create one then redirect so URL reflects the session id
    if (!activeSession) {
      const newSession = await createChatSession(doc.id);
      if (newSession.success) {
        // redirect() throws internally — nothing after this line runs
        redirect(`/dashboard/tutor?doc=${doc.id}&session=${newSession.data.id}`);
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">AI Tutor</h1>
          <p className="text-secondary text-sm mt-1">Ask anything about your documents.</p>
        </div>
        <DocumentSelector documents={documents} selected={docId} basePath="/dashboard/tutor" />
      </div>

      {!docId && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <MessageSquare size={32} className="text-muted mx-auto mb-4" />
          <p className="text-secondary text-sm">Select a document to start a tutoring session.</p>
        </div>
      )}

      {docId && !doc && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <p className="text-muted text-sm">Document not found or still processing.</p>
        </div>
      )}

      {doc && activeSession && (
        <TutorChat session={activeSession} documentTitle={doc.title} />
      )}

      {doc && !activeSession && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <p className="text-muted text-sm">Could not start a session. Try refreshing.</p>
        </div>
      )}
    </div>
  );
}

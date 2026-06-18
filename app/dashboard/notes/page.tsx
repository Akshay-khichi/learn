// app/dashboard/notes/page.tsx
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getNotesByDocument } from '@/app/actions/notes';
import { getUserDocuments } from '@/app/actions/documents';
import { NotesViewer } from '@/components/dashboard/NotesViewer';
import { DocumentSelector } from '@/components/dashboard/DocumentSelector';

interface Props {
  searchParams: Promise<{ doc?: string }>;
}

export default async function NotesPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { doc: docId } = await searchParams;
  const [docsResult, notesResult] = await Promise.all([
    getUserDocuments(),
    docId ? getNotesByDocument(docId) : Promise.resolve(null),
  ]);

  const documents = docsResult.success ? docsResult.data.filter(d => d.status === 'ready') : [];
  const note = notesResult?.success ? notesResult.data : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Notes</h1>
          <p className="text-secondary text-sm mt-1">AI-generated study notes from your PDFs.</p>
        </div>
        <DocumentSelector documents={documents} selected={docId} basePath="/dashboard/notes" />
      </div>

      {!docId && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-muted text-sm">Select a document to view its notes.</p>
        </div>
      )}

      {docId && !note && (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-muted text-sm">Notes not found. The document may still be processing.</p>
        </div>
      )}

      {docId && note && <NotesViewer note={note} documentId={docId} />}
    </div>
  );
}

import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getUserDocuments } from '@/app/actions/documents';
import { DocumentSelector } from '@/components/dashboard/DocumentSelector';
import { RevisionPlanner } from '@/components/revision/RevisionPlanner';
import { Calendar } from 'lucide-react';

interface Props {
  searchParams: Promise<{ doc?: string }>;
}

export default async function RevisionPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { doc: docId } = await searchParams;

  const docsResult = await getUserDocuments();
  const documents = docsResult.success ? docsResult.data.filter(d => d.status === 'ready') : [];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Revision Mode</h1>
          <p className="text-secondary text-sm mt-1">AI-powered exam preparation plan.</p>
        </div>
        <DocumentSelector documents={documents} selected={docId} basePath="/dashboard/revision" />
      </div>

      {!docId && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Calendar size={32} className="text-muted mx-auto mb-4" />
          <p className="text-secondary text-sm">Select a document to create a revision plan.</p>
        </div>
      )}

      {docId && <RevisionPlanner documentId={docId} />}
    </div>
  );
}

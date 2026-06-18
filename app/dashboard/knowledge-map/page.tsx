import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getKnowledgeGraph } from '@/app/actions/knowledge';
import { getUserDocuments } from '@/app/actions/documents';
import { DocumentSelector } from '@/components/dashboard/DocumentSelector';
import { KnowledgeGraph } from '@/components/knowledge-map/KnowledgeGraph';
import { Network } from 'lucide-react';

interface Props {
  searchParams: Promise<{ doc?: string }>;
}

export default async function KnowledgeMapPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { doc: docId } = await searchParams;

  const [docsResult, graphResult] = await Promise.all([
    getUserDocuments(),
    docId ? getKnowledgeGraph(docId) : Promise.resolve(null),
  ]);

  const documents = docsResult.success ? docsResult.data.filter(d => d.status === 'ready') : [];
  const graph = graphResult?.success ? graphResult.data : null;

  return (
    <div className="space-y-4 h-[calc(100vh-140px)] flex flex-col">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Knowledge Map</h1>
          <p className="text-secondary text-sm mt-1">
            {graph ? `${graph.nodes.length} concepts · ${graph.edges.length} connections` : 'Visual concept graph'}
          </p>
        </div>
        <DocumentSelector documents={documents} selected={docId} basePath="/dashboard/knowledge-map" />
      </div>

      {!docId && (
        <div className="flex-1 glass-card rounded-2xl flex items-center justify-center">
          <div className="text-center">
            <Network size={36} className="text-muted mx-auto mb-4" />
            <p className="text-secondary text-sm">Select a document to visualize its knowledge map.</p>
          </div>
        </div>
      )}

      {docId && !graph && (
        <div className="flex-1 glass-card rounded-2xl flex items-center justify-center">
          <p className="text-muted text-sm">Knowledge map not available. Document may still be processing.</p>
        </div>
      )}

      {graph && (
        <div className="flex-1">
          <KnowledgeGraph data={graph} />
        </div>
      )}
    </div>
  );
}

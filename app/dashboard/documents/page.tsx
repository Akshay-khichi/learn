import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getUserDocuments } from '@/app/actions/documents';
import { DocumentCard } from '@/components/dashboard/DocumentCard';
import { DocumentSearch } from '@/components/dashboard/DocumentSearch';
import { UploadDropzone } from '@/components/dashboard/UploadDropzone';
import { NoDocumentsState } from '@/components/shared/EmptyStates';
import { DocumentGridSkeleton } from '@/components/shared/Skeletons';
import { Suspense } from 'react';
import type { DocumentWithProgress } from '@/types';

export default async function DocumentsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const result = await getUserDocuments();
  const documents: DocumentWithProgress[] = result.success ? result.data : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Documents</h1>
          <p className="text-secondary text-sm mt-1">
            {documents.length > 0
              ? `${documents.length} document${documents.length !== 1 ? 's' : ''}`
              : 'Upload a PDF to get started'}
          </p>
        </div>
      </div>

      {/* Upload */}
      <div className="glass-card border border-white/7 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-primary mb-4">Upload New Document</h2>
        <UploadDropzone />
      </div>

      {/* Document list */}
      {documents.length === 0 && (
        <NoDocumentsState />
      )}

      {documents.length > 0 && (
        <div className="space-y-4">
          {/* Search */}
          <DocumentsGrid documents={documents} />
        </div>
      )}
    </div>
  );
}

// Separated so we can add Suspense around it if needed
function DocumentsGrid({ documents }: { documents: DocumentWithProgress[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-primary text-sm">All Documents</h2>
        <span className="text-xs text-muted">{documents.length} total</span>
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map(doc => (
          <DocumentCard key={doc.id} document={doc} />
        ))}
      </div>
    </div>
  );
}

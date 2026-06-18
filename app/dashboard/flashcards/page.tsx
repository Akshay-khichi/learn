import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getDeckByDocument } from '@/app/actions/flashcards';
import { getUserDocuments } from '@/app/actions/documents';
import { StudyDeck } from '@/components/flashcards/StudyDeck';
import { DocumentSelector } from '@/components/dashboard/DocumentSelector';
import { Layers } from 'lucide-react';

interface Props {
  searchParams: Promise<{ doc?: string }>;
}

export default async function FlashcardsPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { doc: docId } = await searchParams;

  const [docsResult, deckResult] = await Promise.all([
    getUserDocuments(),
    docId ? getDeckByDocument(docId) : Promise.resolve(null),
  ]);

  const documents = docsResult.success ? docsResult.data.filter(d => d.status === 'ready') : [];
  const deck = deckResult?.success ? deckResult.data : null;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Flashcards</h1>
          <p className="text-secondary text-sm mt-1">
            {deck ? `${deck.card_count} cards · ${deck.mastered_count} mastered` : 'Spaced repetition study sessions'}
          </p>
        </div>
        <DocumentSelector documents={documents} selected={docId} basePath="/dashboard/flashcards" />
      </div>

      {!docId && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Layers size={32} className="text-muted mx-auto mb-4" />
          <p className="text-secondary text-sm">Select a document to start studying.</p>
        </div>
      )}

      {docId && !deck && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <p className="text-muted text-sm">Flashcards not ready. Document may still be processing.</p>
        </div>
      )}

      {deck && deck.flashcards.length === 0 && (
        <div className="glass-card rounded-2xl p-16 text-center">
          <p className="text-muted text-sm">No flashcards generated for this document.</p>
        </div>
      )}

      {deck && deck.flashcards.length > 0 && (
        <StudyDeck
          cards={deck.flashcards}
          deckTitle={deck.title}
        />
      )}
    </div>
  );
}

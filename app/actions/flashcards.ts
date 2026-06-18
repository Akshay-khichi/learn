'use server';
// app/actions/flashcards.ts
// SM-2 spaced repetition implementation

import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { isValidUUID } from '@/lib/security/sanitize';
import type { ActionResult, Flashcard, FlashcardDeck, ReviewGrade, SM2Result } from '@/types';

async function requireDbUser(clerkId: string) {
  const { data } = await supabaseAdmin
    .from('users').select('id').eq('clerk_id', clerkId).single();
  if (!data) throw new Error('User not found');
  return data;
}

// SM-2 Algorithm
function sm2(
  grade: ReviewGrade,
  repetitions: number,
  easeFactor: number,
  interval: number,
): SM2Result {
  let newRepetitions = repetitions;
  let newEF = easeFactor;
  let newInterval = interval;
  let newStatus: SM2Result['status'] = 'learning';

  if (grade >= 3) {
    // Correct response
    if (repetitions === 0) newInterval = 1;
    else if (repetitions === 1) newInterval = 6;
    else newInterval = Math.round(interval * easeFactor);
    newRepetitions = repetitions + 1;
    newEF = Math.max(1.3, easeFactor + 0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));

    if (newRepetitions >= 3 && grade === 5) newStatus = 'mastered';
    else if (newRepetitions >= 2) newStatus = 'review';
    else newStatus = 'learning';
  } else {
    // Failed — reset
    newRepetitions = 0;
    newInterval = 1;
    newStatus = 'learning';
  }

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + newInterval);

  return {
    interval_days: newInterval,
    ease_factor: newEF,
    repetitions: newRepetitions,
    next_review_at: nextReview,
    status: newStatus,
  };
}

export async function getDeckByDocument(
  documentId: string,
): Promise<ActionResult<FlashcardDeck & { flashcards: Flashcard[] }>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data: deck, error } = await supabaseAdmin
    .from('flashcard_decks')
    .select('*')
    .eq('document_id', documentId)
    .eq('user_id', dbUser.id)
    .single();

  if (error || !deck) return { success: false, error: 'Flashcard deck not found' };

  const { data: cards } = await supabaseAdmin
    .from('flashcards')
    .select('*')
    .eq('deck_id', deck.id)
    .order('next_review_at', { ascending: true });

  return { success: true, data: { ...(deck as FlashcardDeck), flashcards: (cards ?? []) as Flashcard[] } };
}

export async function reviewFlashcard(
  flashcardId: string,
  grade: ReviewGrade,
): Promise<ActionResult<Flashcard>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(flashcardId)) return { success: false, error: 'Invalid flashcard ID' };

  // Grade must be one of the SM-2 enum values 0-5. Reject anything else
  // (e.g. a tampered client sending grade: 999) before it reaches sm2().
  if (!Number.isInteger(grade) || grade < 0 || grade > 5) {
    return { success: false, error: 'Invalid grade' };
  }

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data: card } = await supabaseAdmin
    .from('flashcards')
    .select('*')
    .eq('id', flashcardId)
    .eq('user_id', dbUser.id)
    .single();

  if (!card) return { success: false, error: 'Card not found' };

  const sm2Result = sm2(
    grade,
    card.repetitions,
    card.ease_factor,
    card.interval_days,
  );

  const { data: updated, error } = await supabaseAdmin
    .from('flashcards')
    .update({
      interval_days:    sm2Result.interval_days,
      ease_factor:      sm2Result.ease_factor,
      repetitions:      sm2Result.repetitions,
      next_review_at:   sm2Result.next_review_at.toISOString(),
      last_reviewed_at: new Date().toISOString(),
      status:           sm2Result.status,
    })
    .eq('id', flashcardId)
    .eq('user_id', dbUser.id)
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  // Trigger fn_sync_flashcard_mastery fires via DB trigger on status change
  return { success: true, data: updated as Flashcard };
}

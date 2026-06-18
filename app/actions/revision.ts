'use server';
// app/actions/revision.ts

import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { generateRevisionPlan } from '@/lib/ai/gemini';
import { isValidUUID } from '@/lib/security/sanitize';
import type { ActionResult, RevisionPlan } from '@/types';

export async function getRevisionPlan(
  documentId: string,
  daysUntilExam: number,
): Promise<ActionResult<RevisionPlan>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  // Number.isFinite rejects NaN/Infinity — a plain `< 1 || > 365` check
  // would let NaN through (NaN < 1 and NaN > 365 are both false).
  if (!Number.isFinite(daysUntilExam) || daysUntilExam < 1 || daysUntilExam > 365) {
    return { success: false, error: 'Days must be between 1 and 365' };
  }

  const { data: dbUser } = await supabaseAdmin
    .from('users').select('id').eq('clerk_id', userId).single();
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data: doc } = await supabaseAdmin
    .from('documents')
    .select('extracted_text, status, title')
    .eq('id', documentId)
    .eq('user_id', dbUser.id)
    .single();

  if (!doc || doc.status !== 'ready') {
    return { success: false, error: 'Document not found or not ready' };
  }
  if (!doc.extracted_text) {
    return { success: false, error: 'Document text not available' };
  }

  try {
    const plan = await generateRevisionPlan(doc.extracted_text, daysUntilExam);
    return { success: true, data: plan };
  } catch (err) {
    return { success: false, error: `Failed to generate plan: ${(err as Error).message}` };
  }
}

export async function getDocumentProgress(documentId: string) {
  const { userId } = await auth();
  if (!userId) return null;
  if (!isValidUUID(documentId)) return null;

  const { data: dbUser } = await supabaseAdmin
    .from('users').select('id').eq('clerk_id', userId).single();
  if (!dbUser) return null;

  const { data } = await supabaseAdmin
    .from('progress')
    .select('*')
    .eq('document_id', documentId)
    .eq('user_id', dbUser.id)
    .single();

  return data;
}

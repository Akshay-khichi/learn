'use server';
// app/actions/notes.ts

import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { isValidUUID } from '@/lib/security/sanitize';
import type { ActionResult, Note } from '@/types';

async function requireDbUser(clerkId: string) {
  const { data } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('clerk_id', clerkId)
    .single();
  if (!data) throw new Error('User not found');
  return data;
}

export async function getNotesByDocument(
  documentId: string,
): Promise<ActionResult<Note>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data, error } = await supabaseAdmin
    .from('notes')
    .select('*')
    .eq('document_id', documentId)
    .eq('user_id', dbUser.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error) return { success: false, error: 'Notes not found' };
  return { success: true, data: data as Note };
}

export async function markNotesRead(
  documentId: string,
): Promise<ActionResult<void>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  await supabaseAdmin
    .from('progress')
    .upsert({
      user_id: dbUser.id,
      document_id: documentId,
      notes_read: true,
      last_activity_at: new Date().toISOString(),
    }, { onConflict: 'user_id,document_id' });

 try {
  await supabaseAdmin.rpc('fn_recalculate_mastery', {
    p_user_id: dbUser.id,
    p_document_id: documentId,
  });
} catch {}

  return { success: true, data: undefined };
}

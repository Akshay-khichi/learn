'use server';
// app/actions/user.ts

import { auth, clerkClient } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/db/supabase';
import { sanitizeText, clampString } from '@/lib/security/sanitize';
import type { ActionResult, User } from '@/types';

async function requireDbUser(clerkId: string) {
  const { data } = await supabaseAdmin
    .from('users').select('*').eq('clerk_id', clerkId).single();
  if (!data) throw new Error('User not found');
  return data as User;
}

export async function getCurrentUser(): Promise<ActionResult<User>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  try {
    const user = await requireDbUser(userId);
    return { success: true, data: user };
  } catch {
    return { success: false, error: 'User not found' };
  }
}

export async function updateProfile(
  fullName: string,
): Promise<ActionResult<void>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  const clean = sanitizeText(fullName);
  if (!clean || clean.length < 2) return { success: false, error: 'Name must be at least 2 characters' };
  if (clean.length > 100) return { success: false, error: 'Name too long' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { error } = await supabaseAdmin
    .from('users')
    .update({ full_name: clean })
    .eq('id', dbUser.id);

  if (error) return { success: false, error: error.message };

  // Sync to Clerk
  try {
    const client = await clerkClient();
    const [firstName, ...rest] = clean.split(' ');
    await client.users.updateUser(userId, {
      firstName,
      lastName: rest.join(' ') || undefined,
    });
  } catch {
    // Non-fatal if Clerk sync fails
  }

  revalidatePath('/dashboard/profile');
  return { success: true, data: undefined };
}

export async function getUserStats(): Promise<ActionResult<{
  documentsCount: number;
  notesCount: number;
  flashcardsCount: number;
  quizzesCount: number;
  tutorMessages: number;
  averageMastery: number;
  creditsUsed: number;
  creditsLimit: number;
  joinedAt: string;
}>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const [docsRes, notesRes, decksRes, quizzesRes, progressRes] = await Promise.all([
    supabaseAdmin.from('documents').select('id', { count: 'exact', head: true }).eq('user_id', dbUser.id),
    supabaseAdmin.from('notes').select('id', { count: 'exact', head: true }).eq('user_id', dbUser.id),
    supabaseAdmin.from('flashcard_decks').select('id', { count: 'exact', head: true }).eq('user_id', dbUser.id),
    supabaseAdmin.from('quizzes').select('id', { count: 'exact', head: true }).eq('user_id', dbUser.id),
    supabaseAdmin.from('progress').select('mastery_percentage, tutor_messages').eq('user_id', dbUser.id),
  ]);

  const progressRows = progressRes.data ?? [];
  const avgMastery = progressRows.length > 0
    ? Math.round(progressRows.reduce((s, r) => s + r.mastery_percentage, 0) / progressRows.length)
    : 0;
  const totalTutor = progressRows.reduce((s, r) => s + r.tutor_messages, 0);

  return {
    success: true,
    data: {
      documentsCount:  docsRes.count   ?? 0,
      notesCount:      notesRes.count  ?? 0,
      flashcardsCount: decksRes.count  ?? 0,
      quizzesCount:    quizzesRes.count ?? 0,
      tutorMessages:   totalTutor,
      averageMastery:  avgMastery,
      creditsUsed:     dbUser.credits_used,
      creditsLimit:    dbUser.credits_limit,
      joinedAt:        dbUser.created_at,
    },
  };
}

// Called by Clerk webhook on user.created
export async function syncClerkUser(data: {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  imageUrl?: string | null;
}): Promise<void> {
  const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ') || null;
  await supabaseAdmin.from('users').upsert({
    clerk_id:   data.id,
    email:      data.email,
    full_name:  fullName,
    avatar_url: data.imageUrl ?? null,
  }, { onConflict: 'clerk_id' });
}

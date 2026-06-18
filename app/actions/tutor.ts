'use server';
// app/actions/tutor.ts

import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { tutorChat } from '@/lib/ai/gemini';
import { isValidUUID } from '@/lib/security/sanitize';
import type { ActionResult, ChatMessage, ChatSession } from '@/types';

async function requireDbUser(clerkId: string) {
  const { data } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('clerk_id', clerkId)
    .single();
  if (!data) throw new Error('User not found');
  return data;
}

// ─────────────────────────────────────────
// CREATE SESSION
// ─────────────────────────────────────────
export async function createChatSession(
  documentId: string,
): Promise<ActionResult<ChatSession>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  // Verify document ownership
  const { data: doc } = await supabaseAdmin
    .from('documents')
    .select('id, title')
    .eq('id', documentId)
    .eq('user_id', dbUser.id)
    .eq('status', 'ready')
    .single();

  if (!doc) return { success: false, error: 'Document not found or still processing' };

  const { data: session, error } = await supabaseAdmin
    .from('chat_sessions')
    .insert({
      document_id: documentId,
      user_id: dbUser.id,
      title: `Chat — ${new Date().toLocaleDateString()}`,
    })
    .select()
    .single();

  if (error || !session) return { success: false, error: 'Failed to create chat session' };
  return { success: true, data: session as ChatSession };
}

// ─────────────────────────────────────────
// SEND MESSAGE
// ─────────────────────────────────────────
export async function sendTutorMessage(
  sessionId: string,
  userMessage: string,
): Promise<ActionResult<ChatMessage>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(sessionId)) return { success: false, error: 'Invalid session ID' };

  const trimmed = userMessage.trim();
  if (!trimmed) return { success: false, error: 'Message cannot be empty' };
  if (trimmed.length > 2000) return { success: false, error: 'Message too long (max 2000 chars)' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  // Get session with document context
  const { data: session } = await supabaseAdmin
    .from('chat_sessions')
    .select(`
      id,
      document_id,
      documents!inner (
        extracted_text,
        title,
        status
      )
    `)
    .eq('id', sessionId)
    .eq('user_id', dbUser.id)
    .single();

  if (!session) return { success: false, error: 'Session not found' };

  const doc = (session as Record<string, unknown>).documents as { extracted_text?: string; title?: string; status?: string } | null;
  if (!doc || doc.status !== 'ready') {
    return { success: false, error: 'Document is not ready for tutoring' };
  }

  const documentContext = doc.extracted_text ?? '';

  // Get last 20 messages for history
  const { data: recentMessages } = await supabaseAdmin
    .from('chat_messages')
    .select('role, content')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })
    .limit(20);

  const history = (recentMessages ?? []).map(m => ({
    role: m.role as 'user' | 'model',
    parts: [{ text: m.content }],
  }));

  // Save user message first
  await supabaseAdmin.from('chat_messages').insert({
    session_id: sessionId,
    user_id: dbUser.id,
    role: 'user',
    content: trimmed,
  });

  // Get AI response
  let aiContent: string;
  try {
    aiContent = await tutorChat(trimmed, documentContext, history);
  } catch (err) {
    return {
      success: false,
      error: `AI tutor unavailable: ${err instanceof Error ? err.message : 'Unknown error'}`,
    };
  }

  // Save AI response
  const { data: aiMessage, error: saveError } = await supabaseAdmin
    .from('chat_messages')
    .insert({
      session_id: sessionId,
      user_id: dbUser.id,
      role: 'assistant',
      content: aiContent,
    })
    .select()
    .single();

  if (saveError || !aiMessage) {
    return { success: false, error: 'Failed to save response' };
  }

  // Update session message count + timestamp
  await supabaseAdmin
    .from('chat_sessions')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', sessionId);

  // Update progress (fire and forget)
try {
  await supabaseAdmin.rpc('increment_tutor_messages', {
    p_user_id: dbUser.id,
    p_document_id: session.document_id,
  });
} catch {}

  return { success: true, data: aiMessage as ChatMessage };
}

// ─────────────────────────────────────────
// GET SESSION MESSAGES
// ─────────────────────────────────────────
export async function getChatMessages(
  sessionId: string,
): Promise<ActionResult<ChatMessage[]>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(sessionId)) return { success: false, error: 'Invalid session ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data, error } = await supabaseAdmin
    .from('chat_messages')
    .select('*')
    .eq('session_id', sessionId)
    // Verify ownership via join
    .eq('user_id', dbUser.id)
    .order('created_at', { ascending: true });

  if (error) return { success: false, error: error.message };
  return { success: true, data: (data ?? []) as ChatMessage[] };
}

// ─────────────────────────────────────────
// GET ALL SESSIONS FOR DOCUMENT
// ─────────────────────────────────────────
export async function getChatSessions(
  documentId: string,
): Promise<ActionResult<ChatSession[]>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data, error } = await supabaseAdmin
    .from('chat_sessions')
    .select('*')
    .eq('document_id', documentId)
    .eq('user_id', dbUser.id)
    .order('updated_at', { ascending: false });

  if (error) return { success: false, error: error.message };
  return { success: true, data: (data ?? []) as ChatSession[] };
}

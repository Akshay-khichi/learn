import { auth } from '@clerk/nextjs/server';
import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { tutorChatStream } from '@/lib/ai/gemini';
import { tutorRateLimit, geminiRateLimit } from '@/lib/security/rateLimit';
import { sanitizeText, isValidUUID } from '@/lib/security/sanitize';
import { track } from '@/lib/analytics';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Typed shape returned from the Supabase join
interface SessionWithDocument {
  id: string;
  document_id: string;
  documents: {
    extracted_text: string | null;
    status: string | null;
  };
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return new Response('Unauthorized', { status: 401 });

  const tutorLimit  = tutorRateLimit(userId);
  const geminiLimit = geminiRateLimit(userId);

  if (!tutorLimit.allowed) {
    return new Response('Too many messages. Please wait a moment.', {
      status: 429,
      headers: { 'Retry-After': String(Math.ceil(tutorLimit.retryAfterMs / 1000)) },
    });
  }
  if (!geminiLimit.allowed) {
    await track('error.gemini_rate_limited', { userId });
    return new Response('AI rate limit reached. Try again in a minute.', {
      status: 429,
      headers: { 'Retry-After': String(Math.ceil(geminiLimit.retryAfterMs / 1000)) },
    });
  }

  const body = await req.json().catch(() => ({})) as Record<string, unknown>;
  const sessionId = sanitizeText(body.sessionId);
  const message   = sanitizeText(body.message);

  if (!sessionId || !message) return new Response('Bad Request', { status: 400 });
  if (!isValidUUID(sessionId)) return new Response('Invalid session ID', { status: 400 });
  if (message.length > 2000)  return new Response('Message too long', { status: 400 });

  const { data: dbUser } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single();
  if (!dbUser) return new Response('User not found', { status: 404 });

  // Separate the query from the cast — cast applied to data only, not the whole chain
  const { data: sessionRaw, error: sessionError } = await supabaseAdmin
    .from('chat_sessions')
    .select('id, document_id, documents!inner(extracted_text, status)')
    .eq('id', sessionId)
    .eq('user_id', dbUser.id)
    .single();

  if (sessionError || !sessionRaw) return new Response('Session not found', { status: 404 });

  // Safe cast after null check — Supabase join returns nested object for !inner
  const session = sessionRaw as unknown as SessionWithDocument;

  if (session.documents?.status !== 'ready') {
    return new Response('Document not ready', { status: 422 });
  }

  const { data: history } = await supabaseAdmin
    .from('chat_messages')
    .select('role, content')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })
    .limit(20);

  const chatHistory = (history ?? []).map(m => ({
    role: m.role as 'user' | 'model',
    parts: [{ text: m.content as string }],
  }));

  await supabaseAdmin.from('chat_messages').insert({
    session_id: sessionId,
    user_id:    dbUser.id,
    role:       'user',
    content:    message,
  });

  await track('tutor.message_sent', { userId, documentId: session.document_id });

  let geminiStream: ReadableStream<string>;
  try {
    geminiStream = await tutorChatStream(
      message,
      session.documents?.extracted_text ?? '',
      chatHistory,
    );
  } catch (err) {
    return new Response(`AI error: ${(err as Error).message}`, { status: 503 });
  }

  const [clientStream, saveStream] = geminiStream.tee();

  // Save assistant message after streaming completes
  const savePromise = (async () => {
    const reader = saveStream.getReader();
    let full = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      full += value;
    }
    await supabaseAdmin.from('chat_messages').insert({
      session_id: sessionId,
      user_id:    dbUser.id,
      role:       'assistant',
      content:    full,
    });
  try {
  await supabaseAdmin.rpc('increment_tutor_messages', {
    p_user_id: dbUser.id,
    p_document_id: session.document_id,
  });
} catch {}
  })();

  const enc = new TextEncoder();
  return new Response(
    new ReadableStream<Uint8Array>({
      async start(ctrl) {
        const r = clientStream.getReader();
        try {
          while (true) {
            const { done, value } = await r.read();
            if (done) break;
            ctrl.enqueue(enc.encode(value));
          }
        } finally {
          ctrl.close();
          await savePromise.catch(console.error);
        }
      },
    }),
    {
      headers: {
        'Content-Type':     'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    },
  );
}

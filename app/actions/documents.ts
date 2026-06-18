'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/db/supabase';
import { extractTextFromPDF, filenameToTitle, estimateReadingTime } from '@/lib/pdf/extractor';
import { generateNotes, generateFlashcards, generateMCQs } from '@/lib/ai/gemini';
import { uploadRateLimit, geminiRateLimit } from '@/lib/security/rateLimit';
import { sanitizeText, isValidUUID, clampString, hasPdfMagicBytes } from '@/lib/security/sanitize';
import { features } from '@/lib/env';
import { track } from '@/lib/analytics';
import type { ActionResult, Document, DocumentWithProgress } from '@/types';

async function requireDbUser(clerkId: string) {
  const { data: existing } = await supabaseAdmin
    .from('users').select('id, credits_used, credits_limit').eq('clerk_id', clerkId).single();
  if (existing) return existing;
  const { data: created } = await supabaseAdmin
    .from('users').insert({ clerk_id: clerkId, email: `${clerkId}@placeholder.com` })
    .select('id, credits_used, credits_limit').single();
  if (!created) throw new Error('Failed to init user');
  return created;
}

export async function uploadDocument(formData: FormData): Promise<ActionResult<Document>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  const uploadLimit = uploadRateLimit(userId);
  if (!uploadLimit.allowed) {
    return { success: false, error: `Upload limit reached. Try again in ${Math.ceil(uploadLimit.retryAfterMs / 60000)} minutes.`, code: 'RATE_LIMITED' };
  }

  const file = formData.get('file') as File | null;
  if (!file)                              return { success: false, error: 'No file provided' };
  if (file.type !== 'application/pdf')    return { success: false, error: 'Only PDF files are supported' };
  if (file.size > features.maxFileSize)   return { success: false, error: `File must be under ${features.maxFileSize / 1024 / 1024}MB` };
  if (file.size < 100)                    return { success: false, error: 'File appears to be empty' };

  // Read once — also used for the magic-byte check below
  const buffer = await file.arrayBuffer();

  // `file.type` is client-supplied and can be spoofed. Verify the actual
  // file bytes start with the PDF signature before storing/parsing it.
  if (!hasPdfMagicBytes(buffer)) {
    return { success: false, error: 'File is not a valid PDF' };
  }

  let dbUser: { id: string; credits_used: number; credits_limit: number };
  try { dbUser = await requireDbUser(userId); }
  catch { return { success: false, error: 'Account error. Try refreshing.' }; }

  if (dbUser.credits_used >= dbUser.credits_limit) {
    await track('user.credit_limit_hit', { userId });
    return { success: false, error: 'Credit limit reached. Upgrade your plan.', code: 'LIMIT_REACHED' };
  }

  // Check document count limit
  const { count } = await supabaseAdmin.from('documents')
    .select('id', { count: 'exact', head: true }).eq('user_id', dbUser.id);
  if ((count ?? 0) >= features.maxDocumentsPerUser) {
    return { success: false, error: `Maximum ${features.maxDocumentsPerUser} documents per account reached.` };
  }

  const title       = clampString(filenameToTitle(file.name), 200);
  const storagePath = `${dbUser.id}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

  const { error: storageError } = await supabaseAdmin.storage
    .from('documents').upload(storagePath, buffer, { contentType: 'application/pdf', upsert: false });
  if (storageError) return { success: false, error: `Upload failed: ${storageError.message}` };

  // Note: the 'documents' storage bucket is private. We intentionally do NOT
  // store a getPublicUrl() result here — that API returns a URL string
  // regardless of bucket visibility, and persisting it could create a false
  // sense that the file is safe to link to if the bucket is ever
  // misconfigured to public. file_url stores the storage path; generate a
  // short-lived signed URL on-demand if/when file access is needed.
  const fileUrl = storagePath;

  const { data: document, error: dbError } = await supabaseAdmin.from('documents').insert({
    user_id: dbUser.id, title, file_name: file.name, file_size: file.size,
    file_url: fileUrl, storage_path: storagePath, status: 'processing',
  }).select().single();

  if (dbError || !document) {
    await supabaseAdmin.storage.from('documents').remove([storagePath]);
    return { success: false, error: 'Failed to save document record' };
  }

  await track('document.uploaded', { userId, documentId: document.id });

  processDocumentBackground(document.id, dbUser.id, userId, buffer, title).catch(async err => {
    console.error(`[NEXORA] Processing failed doc=${document.id}:`, err);
    await track('error.processing_failed', { userId, documentId: document.id, properties: { error: err.message } });
    await supabaseAdmin.from('documents').update({
      status: 'error', error_message: err instanceof Error ? err.message : 'Processing failed',
    }).eq('id', document.id);
  });

  revalidatePath('/dashboard');
  return { success: true, data: document as Document };
}

async function processDocumentBackground(
  documentId: string, userId: string, clerkId: string, buffer: ArrayBuffer, title: string,
) {
  const log = (m: string) => console.log(`[NEXORA][${documentId.slice(0,8)}] ${m}`);

  const geminiLimit = geminiRateLimit(clerkId);
  if (!geminiLimit.allowed) throw new Error('Gemini rate limit hit during processing. Try again later.');

  log('Extracting text...');
  const { text: rawText, pageCount, wordCount } = await extractTextFromPDF(buffer);
  log(`Extracted ${wordCount} words from ${pageCount} pages`);

  // Cap stored/used text at 100k chars (~100KB). This is far beyond the
  // largest single prompt slice used anywhere in lib/ai/gemini.ts (30k),
  // but bounds worst-case row size and network payload for very large
  // (up to 200-page) documents, and limits the surface area for any
  // injected content in the source PDF.
  const MAX_STORED_TEXT_CHARS = 100_000;
  const text = rawText.length > MAX_STORED_TEXT_CHARS
    ? rawText.slice(0, MAX_STORED_TEXT_CHARS)
    : rawText;

  await supabaseAdmin.from('documents').update({
    extracted_text: text, page_count: pageCount, word_count: wordCount,
  }).eq('id', documentId);

  log('Running parallel AI generation...');
  const [notesR, flashR, mcqR] = await Promise.allSettled([
    generateNotes(text, title),
    generateFlashcards(text, 30),
    generateMCQs(text, 20, 'mixed'),
  ]);

  let summary: string | null = null;

  if (notesR.status === 'fulfilled') {
    const n = notesR.value;
    summary = n.summary;
    await supabaseAdmin.from('notes').insert({
      document_id: documentId, user_id: userId, title: `Notes — ${title}`, content: n,
      word_count: [n.summary, ...n.keyPoints, ...n.sections.map(s => s.content)].join(' ').split(/\s+/).length,
      reading_time_minutes: estimateReadingTime(wordCount),
    });
    log('Notes saved');
  } else { log(`Notes failed: ${notesR.reason}`); }

  let flashcardCount = 0;
  if (flashR.status === 'fulfilled') {
    const cards = flashR.value;
    flashcardCount = cards.length;
    const { data: deck } = await supabaseAdmin.from('flashcard_decks').insert({
      document_id: documentId, user_id: userId,
      title: `Flashcards — ${title}`, card_count: flashcardCount,
    }).select('id').single();
    if (deck && cards.length > 0) {
      await supabaseAdmin.from('flashcards').insert(
        cards.map(c => ({ deck_id: deck.id, user_id: userId, front: c.front, back: c.back, hint: c.hint || null, difficulty: c.difficulty }))
      );
    }
    log(`Flashcards saved (${flashcardCount})`);
  } else { log(`Flashcards failed: ${flashR.reason}`); }

  if (mcqR.status === 'fulfilled') {
    const questions = mcqR.value;
    const { data: quiz } = await supabaseAdmin.from('quizzes').insert({
      document_id: documentId, user_id: userId,
      title: `Quiz — ${title}`, question_count: questions.length, difficulty: 'mixed',
    }).select('id').single();
    if (quiz && questions.length > 0) {
      await supabaseAdmin.from('quiz_questions').insert(
        questions.map(q => ({ quiz_id: quiz.id, ...q }))
      );
    }
    log(`MCQs saved (${questions.length})`);
  } else { log(`MCQs failed: ${mcqR.reason}`); }

  await supabaseAdmin.from('progress').upsert({
    user_id: userId, document_id: documentId, flashcards_total: flashcardCount,
  }, { onConflict: 'user_id,document_id', ignoreDuplicates: false });

  await supabaseAdmin.from('documents').update({ status: 'ready', summary }).eq('id', documentId);

  // Increment credits
  // Atomic increment — single UPDATE avoids TOCTOU race condition
  await supabaseAdmin.rpc('increment_user_credits', { p_user_id: userId });

  await track('document.processed', { userId: clerkId, documentId });
  log('Done');
}

export async function getUserDocuments(): Promise<ActionResult<DocumentWithProgress[]>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data, error } = await supabaseAdmin
    .from('documents')
    .select(`*, progress(mastery_percentage,notes_read,flashcards_completed,flashcards_total,quiz_best_score,quiz_attempts,tutor_messages,last_activity_at)`)
    .eq('user_id', dbUser.id)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message };

  const docs = (data ?? []).map((d: Record<string, unknown>) => ({
    ...d,
    progress: Array.isArray(d.progress) && d.progress.length > 0 ? d.progress[0] : null,
  })) as DocumentWithProgress[];

  return { success: true, data: docs };
}

export async function getDocument(documentId: string): Promise<ActionResult<Document>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data, error } = await supabaseAdmin
    .from('documents').select('*').eq('id', documentId).eq('user_id', dbUser.id).single();
  if (error) return { success: false, error: 'Document not found' };
  return { success: true, data: data as Document };
}

export async function deleteDocument(documentId: string): Promise<ActionResult<void>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data: doc } = await supabaseAdmin
    .from('documents').select('storage_path').eq('id', documentId).eq('user_id', dbUser.id).single();
  if (!doc) return { success: false, error: 'Document not found' };

  await supabaseAdmin.storage.from('documents').remove([doc.storage_path]);
  const { error } = await supabaseAdmin.from('documents').delete().eq('id', documentId).eq('user_id', dbUser.id);
  if (error) return { success: false, error: error.message };

  await track('document.deleted', { userId, documentId });
  revalidatePath('/dashboard');
  return { success: true, data: undefined };
}

export async function renameDocument(documentId: string, title: string): Promise<ActionResult<void>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const clean = sanitizeText(title);
  if (!clean || clean.length > 200) return { success: false, error: 'Title must be 1-200 characters' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { error } = await supabaseAdmin
    .from('documents').update({ title: clean }).eq('id', documentId).eq('user_id', dbUser.id);
  if (error) return { success: false, error: error.message };

  revalidatePath('/dashboard');
  return { success: true, data: undefined };
}

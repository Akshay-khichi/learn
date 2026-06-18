'use server';
// app/actions/quiz.ts

import { auth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/db/supabase';
import { isValidUUID, clampNonNegativeInt } from '@/lib/security/sanitize';
import type { ActionResult, Quiz, QuizQuestion, QuizAttempt, QuizWithQuestions } from '@/types';

async function requireDbUser(clerkId: string) {
  const { data } = await supabaseAdmin
    .from('users').select('id').eq('clerk_id', clerkId).single();
  if (!data) throw new Error('User not found');
  return data;
}

export async function getQuizByDocument(
  documentId: string,
): Promise<ActionResult<QuizWithQuestions>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(documentId)) return { success: false, error: 'Invalid document ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data: quiz, error } = await supabaseAdmin
    .from('quizzes')
    .select('*')
    .eq('document_id', documentId)
    .eq('user_id', dbUser.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error || !quiz) return { success: false, error: 'Quiz not found' };

  const { data: questions } = await supabaseAdmin
    .from('quiz_questions')
    .select('*')
    .eq('quiz_id', quiz.id)
    .order('created_at', { ascending: true });

  return {
    success: true,
    data: {
      ...(quiz as Quiz),
      questions: (questions ?? []) as QuizQuestion[],
    },
  };
}

// Maximum plausible quiz length. Generation caps at 20 questions
// (see lib/ai/gemini.ts generateMCQs), so 100 gives generous headroom
// while bounding the size of the `answers` JSONB payload.
const MAX_QUIZ_QUESTIONS = 100;

// 10 hours — generous upper bound for a single quiz attempt.
const MAX_TIME_TAKEN_SECONDS = 36_000;

export async function submitQuizAttempt(
  quizId: string,
  answers: unknown,
  timeTakenSeconds: unknown,
): Promise<ActionResult<{ attempt: QuizAttempt; results: Array<{ questionId: string; correct: boolean; explanation: string }> }>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(quizId)) return { success: false, error: 'Invalid quiz ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  // Verify quiz ownership
  const { data: quiz } = await supabaseAdmin
    .from('quizzes')
    .select('id, question_count')
    .eq('id', quizId)
    .eq('user_id', dbUser.id)
    .single();

  if (!quiz) return { success: false, error: 'Quiz not found' };

  // Get correct answers
  const { data: questions } = await supabaseAdmin
    .from('quiz_questions')
    .select('id, correct_option_id, explanation')
    .eq('quiz_id', quizId);

  if (!questions || questions.length === 0) {
    return { success: false, error: 'Quiz has no questions' };
  }
  if (questions.length > MAX_QUIZ_QUESTIONS) {
    return { success: false, error: 'Quiz exceeds maximum question count' };
  }

  // Validate `answers` shape: must be a plain object, keys must be real
  // question IDs from this quiz, values must be short strings (option IDs
  // like "A"/"B"/"C"/"D"). Anything else is dropped rather than trusted —
  // this is a client-supplied payload that gets stored as JSONB.
  const validQuestionIds = new Set(questions.map(q => q.id));
  const safeAnswers: Record<string, string> = {};
  if (typeof answers === 'object' && answers !== null && !Array.isArray(answers)) {
    for (const [qId, optionId] of Object.entries(answers as Record<string, unknown>)) {
      if (!validQuestionIds.has(qId)) continue;
      if (typeof optionId !== 'string' || optionId.length === 0 || optionId.length > 10) continue;
      safeAnswers[qId] = optionId;
    }
  }

  const safeTimeTaken = clampNonNegativeInt(timeTakenSeconds, MAX_TIME_TAKEN_SECONDS, 0);

  // Grade
  const results = questions.map(q => ({
    questionId: q.id,
    correct: safeAnswers[q.id] === q.correct_option_id,
    explanation: q.explanation ?? '',
  }));

  const score = results.filter(r => r.correct).length;

  // Save attempt (triggers fn_update_quiz_progress)
  const { data: attempt, error } = await supabaseAdmin
    .from('quiz_attempts')
    .insert({
      quiz_id: quizId,
      user_id: dbUser.id,
      answers: safeAnswers,
      score,
      total_questions: questions.length,
      time_taken_seconds: safeTimeTaken,
    })
    .select()
    .single();

  if (error || !attempt) {
    return { success: false, error: 'Failed to save attempt' };
  }

  return { success: true, data: { attempt: attempt as QuizAttempt, results } };
}

export async function getQuizAttempts(
  quizId: string,
): Promise<ActionResult<QuizAttempt[]>> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' };
  if (!isValidUUID(quizId)) return { success: false, error: 'Invalid quiz ID' };

  const dbUser = await requireDbUser(userId).catch(() => null);
  if (!dbUser) return { success: false, error: 'User not found' };

  const { data, error } = await supabaseAdmin
    .from('quiz_attempts')
    .select('*')
    .eq('quiz_id', quizId)
    .eq('user_id', dbUser.id)
    .order('completed_at', { ascending: false });

  if (error) return { success: false, error: error.message };
  return { success: true, data: (data ?? []) as QuizAttempt[] };
}

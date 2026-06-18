// lib/analytics.ts
// Lightweight server-side event logging to Supabase

import { supabaseAdmin } from '@/lib/db/supabase';

export type AnalyticsEvent =
  | 'document.uploaded'
  | 'document.processed'
  | 'document.deleted'
  | 'notes.viewed'
  | 'flashcards.session_started'
  | 'flashcards.card_reviewed'
  | 'quiz.started'
  | 'quiz.submitted'
  | 'tutor.message_sent'
  | 'revision.plan_generated'
  | 'user.signed_up'
  | 'user.credit_limit_hit'
  | 'error.processing_failed'
  | 'error.gemini_rate_limited';

interface EventPayload {
  userId?: string;
  documentId?: string;
  properties?: Record<string, string | number | boolean | null>;
}

// Fire-and-forget analytics log — never throws
export async function track(event: AnalyticsEvent, payload: EventPayload = {}): Promise<void> {
  try {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[ANALYTICS] ${event}`, payload);
      return;
    }
    await supabaseAdmin.from('analytics_events').insert({
      event,
      user_id:     payload.userId ?? null,
      document_id: payload.documentId ?? null,
      properties:  payload.properties ?? {},
      created_at:  new Date().toISOString(),
    });
  } catch {
    // Silently fail — analytics must never break core flows
  }
}

// Client-side tracking — sends to our own API (no external SDK needed)
export function trackClient(event: AnalyticsEvent, properties?: Record<string, string | number | boolean | null>) {
  if (typeof window === 'undefined') return;
  try {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, properties }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

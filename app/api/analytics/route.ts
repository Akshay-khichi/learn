import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { track } from '@/lib/analytics';
import type { AnalyticsEvent } from '@/lib/analytics';
import { rateLimit } from '@/lib/security/rateLimit';

// Allowlist — must match the AnalyticsEvent union in lib/analytics.ts exactly.
// Prevents arbitrary event strings from being written to the database.
const VALID_EVENTS = new Set<AnalyticsEvent>([
  'document.uploaded',
  'document.processed',
  'document.deleted',
  'notes.viewed',
  'flashcards.session_started',
  'flashcards.card_reviewed',
  'quiz.started',
  'quiz.submitted',
  'tutor.message_sent',
  'revision.plan_generated',
  'user.signed_up',
  'user.credit_limit_hit',
  'error.processing_failed',
  'error.gemini_rate_limited',
]);

const MAX_PROPERTIES_KEYS = 10;
const MAX_PROPERTY_VALUE_LENGTH = 200;

function sanitizeProperties(
  input: unknown,
): Record<string, string | number | boolean | null> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return {};

  const out: Record<string, string | number | boolean | null> = {};
  const entries = Object.entries(input as Record<string, unknown>).slice(0, MAX_PROPERTIES_KEYS);

  for (const [key, value] of entries) {
    if (key.length > 50) continue;
    if (typeof value === 'string') {
      out[key] = value.slice(0, MAX_PROPERTY_VALUE_LENGTH);
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      out[key] = value;
    } else if (typeof value === 'boolean' || value === null) {
      out[key] = value;
    }
    // Objects/arrays/functions silently dropped — no nested payloads
  }
  return out;
}

export async function POST(req: NextRequest) {
  // Require authentication — this is a write endpoint to the database.
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Per-user rate limit — 60 events/minute is generous for legitimate client
  // tracking but stops a compromised/malicious client from flooding the table.
  const limit = rateLimit(`analytics:${userId}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const { event, properties } = body as { event?: unknown; properties?: unknown };

  if (typeof event !== 'string' || !VALID_EVENTS.has(event as AnalyticsEvent)) {
    return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
  }

  await track(event as AnalyticsEvent, {
    userId,
    properties: sanitizeProperties(properties),
  });

  return NextResponse.json({ ok: true });
}

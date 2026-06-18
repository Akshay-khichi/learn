-- ============================================================
-- NEXORA LEARN — Production Schema
-- Migration: 001_initial_schema.sql
-- Auth: Clerk (server actions use service_role, bypasses RLS)
-- RLS is a safety net. Enforcement is via Clerk in server actions.
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- ─────────────────────────────────────────
-- USERS
-- Created by Clerk webhook on sign-up
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_id        TEXT        UNIQUE NOT NULL,
  email           TEXT        UNIQUE NOT NULL,
  full_name       TEXT,
  avatar_url      TEXT,
  plan            TEXT        NOT NULL DEFAULT 'free'
                              CHECK (plan IN ('free', 'pro', 'team')),
  credits_used    INTEGER     NOT NULL DEFAULT 0 CHECK (credits_used >= 0),
  credits_limit   INTEGER     NOT NULL DEFAULT 10 CHECK (credits_limit > 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- DOCUMENTS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.documents (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title           TEXT        NOT NULL,
  file_name       TEXT        NOT NULL,
  file_size       INTEGER     NOT NULL CHECK (file_size > 0),
  file_url        TEXT        NOT NULL,
  storage_path    TEXT        NOT NULL,
  page_count      INTEGER,
  word_count      INTEGER,
  subject         TEXT,
  status          TEXT        NOT NULL DEFAULT 'processing'
                              CHECK (status IN ('uploading','processing','ready','error')),
  error_message   TEXT,
  extracted_text  TEXT,
  summary         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- NOTES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notes (
  id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id           UUID        NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id               UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title                 TEXT        NOT NULL,
  content               JSONB       NOT NULL DEFAULT '{}',
  word_count            INTEGER,
  reading_time_minutes  INTEGER,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- FLASHCARD DECKS + CARDS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.flashcard_decks (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id     UUID        NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id         UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title           TEXT        NOT NULL,
  card_count      INTEGER     NOT NULL DEFAULT 0 CHECK (card_count >= 0),
  mastered_count  INTEGER     NOT NULL DEFAULT 0 CHECK (mastered_count >= 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.flashcards (
  id               UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  deck_id          UUID        NOT NULL REFERENCES public.flashcard_decks(id) ON DELETE CASCADE,
  user_id          UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  front            TEXT        NOT NULL,
  back             TEXT        NOT NULL,
  hint             TEXT,
  difficulty       TEXT        NOT NULL DEFAULT 'medium'
                               CHECK (difficulty IN ('easy','medium','hard')),
  -- SM-2 spaced repetition fields
  interval_days    INTEGER     NOT NULL DEFAULT 1,
  ease_factor      FLOAT       NOT NULL DEFAULT 2.5,
  repetitions      INTEGER     NOT NULL DEFAULT 0,
  next_review_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ,
  status           TEXT        NOT NULL DEFAULT 'new'
                               CHECK (status IN ('new','learning','review','mastered')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- QUIZZES + QUESTIONS + ATTEMPTS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.quizzes (
  id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id         UUID        NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id             UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title               TEXT        NOT NULL,
  question_count      INTEGER     NOT NULL DEFAULT 0,
  time_limit_minutes  INTEGER,
  difficulty          TEXT        NOT NULL DEFAULT 'mixed'
                                  CHECK (difficulty IN ('easy','medium','hard','mixed')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id           UUID        NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question          TEXT        NOT NULL,
  options           JSONB       NOT NULL DEFAULT '[]',
  correct_option_id TEXT        NOT NULL,
  explanation       TEXT,
  topic             TEXT,
  difficulty        TEXT        NOT NULL DEFAULT 'medium'
                                CHECK (difficulty IN ('easy','medium','hard')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id               UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id          UUID        NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  user_id          UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  answers          JSONB       NOT NULL DEFAULT '{}',
  score            INTEGER     NOT NULL CHECK (score >= 0),
  total_questions  INTEGER     NOT NULL CHECK (total_questions > 0),
  percentage       INTEGER     GENERATED ALWAYS AS (
                     CASE WHEN total_questions > 0
                       THEN ROUND((score::FLOAT / total_questions) * 100)::INTEGER
                       ELSE 0 END
                   ) STORED,
  time_taken_seconds INTEGER,
  completed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- CHAT SESSIONS + MESSAGES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id  UUID        NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id      UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title        TEXT        NOT NULL DEFAULT 'New Chat',
  message_count INTEGER    NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id  UUID        NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  user_id     UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role        TEXT        NOT NULL CHECK (role IN ('user','assistant')),
  content     TEXT        NOT NULL,
  metadata    JSONB       NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- PROGRESS TRACKING
-- One row per (user, document) pair
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.progress (
  id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  document_id           UUID        NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  notes_read            BOOLEAN     NOT NULL DEFAULT false,
  flashcards_completed  INTEGER     NOT NULL DEFAULT 0 CHECK (flashcards_completed >= 0),
  flashcards_total      INTEGER     NOT NULL DEFAULT 0 CHECK (flashcards_total >= 0),
  quiz_best_score       INTEGER     CHECK (quiz_best_score BETWEEN 0 AND 100),
  quiz_attempts         INTEGER     NOT NULL DEFAULT 0 CHECK (quiz_attempts >= 0),
  tutor_messages        INTEGER     NOT NULL DEFAULT 0 CHECK (tutor_messages >= 0),
  mastery_percentage    INTEGER     NOT NULL DEFAULT 0 CHECK (mastery_percentage BETWEEN 0 AND 100),
  last_activity_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, document_id)
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_documents_user_id       ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_status        ON public.documents(status);
CREATE INDEX IF NOT EXISTS idx_documents_created_at    ON public.documents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_document_id       ON public.notes(document_id);
CREATE INDEX IF NOT EXISTS idx_notes_user_id           ON public.notes(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_deck_id      ON public.flashcards(deck_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_next_review  ON public.flashcards(next_review_at);
CREATE INDEX IF NOT EXISTS idx_flashcards_status       ON public.flashcards(status);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz_id  ON public.quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id   ON public.quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_doc       ON public.chat_sessions(document_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session   ON public.chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created   ON public.chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_progress_user_id        ON public.progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_last_activity  ON public.progress(last_activity_at DESC);
-- Full-text search
CREATE INDEX IF NOT EXISTS idx_documents_title_trgm    ON public.documents USING gin(title gin_trgm_ops);

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY
-- Server actions use service_role key → bypasses all RLS.
-- These policies protect against direct client-side API calls.
-- ─────────────────────────────────────────
ALTER TABLE public.users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress       ENABLE ROW LEVEL SECURITY;

-- Deny all direct client access (server actions use service_role which bypasses RLS)
CREATE POLICY "deny_direct_access" ON public.users          FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.documents      FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.notes          FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.flashcard_decks FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.flashcards     FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.quizzes        FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.quiz_questions FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.quiz_attempts  FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.chat_sessions  FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.chat_messages  FOR ALL USING (false);
CREATE POLICY "deny_direct_access" ON public.progress       FOR ALL USING (false);

-- ─────────────────────────────────────────
-- FUNCTIONS
-- ─────────────────────────────────────────

-- Auto-update updated_at on any UPDATE
CREATE OR REPLACE FUNCTION public.fn_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Recalculate mastery_percentage from component scores
CREATE OR REPLACE FUNCTION public.fn_recalculate_mastery(p_user_id UUID, p_document_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_notes_score      INTEGER := 0;
  v_flashcard_score  INTEGER := 0;
  v_quiz_score       INTEGER := 0;
  v_total            INTEGER;
BEGIN
  SELECT INTO v_notes_score
    CASE WHEN notes_read THEN 25 ELSE 0 END
  FROM public.progress
  WHERE user_id = p_user_id AND document_id = p_document_id;

  SELECT INTO v_flashcard_score
    CASE
      WHEN flashcards_total = 0 THEN 0
      ELSE LEAST(40, ROUND((flashcards_completed::FLOAT / NULLIF(flashcards_total, 0)) * 40))
    END
  FROM public.progress
  WHERE user_id = p_user_id AND document_id = p_document_id;

  SELECT INTO v_quiz_score
    CASE
      WHEN quiz_best_score IS NULL THEN 0
      ELSE ROUND(quiz_best_score * 0.35)
    END
  FROM public.progress
  WHERE user_id = p_user_id AND document_id = p_document_id;

  v_total := LEAST(100, v_notes_score + v_flashcard_score + v_quiz_score);

  UPDATE public.progress
  SET
    mastery_percentage = v_total,
    last_activity_at   = NOW()
  WHERE user_id = p_user_id AND document_id = p_document_id;
END;
$$;

-- Increment tutor message count
CREATE OR REPLACE FUNCTION public.increment_tutor_messages(p_user_id UUID, p_document_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.progress (user_id, document_id, tutor_messages)
  VALUES (p_user_id, p_document_id, 1)
  ON CONFLICT (user_id, document_id)
  DO UPDATE SET
    tutor_messages   = public.progress.tutor_messages + 1,
    last_activity_at = NOW();
END;
$$;

-- Upsert quiz attempt score into progress
CREATE OR REPLACE FUNCTION public.fn_update_quiz_progress()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.progress (user_id, document_id, quiz_attempts, quiz_best_score)
  SELECT
    NEW.user_id,
    q.document_id,
    1,
    NEW.percentage
  FROM public.quizzes q WHERE q.id = NEW.quiz_id
  ON CONFLICT (user_id, document_id)
  DO UPDATE SET
    quiz_attempts    = public.progress.quiz_attempts + 1,
    quiz_best_score  = GREATEST(public.progress.quiz_best_score, NEW.percentage),
    last_activity_at = NOW();

  PERFORM public.fn_recalculate_mastery(
    NEW.user_id,
    (SELECT document_id FROM public.quizzes WHERE id = NEW.quiz_id)
  );
  RETURN NEW;
END;
$$;

-- Sync flashcard mastered count into deck + progress
CREATE OR REPLACE FUNCTION public.fn_sync_flashcard_mastery()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_mastered   INTEGER;
  v_total      INTEGER;
  v_doc_id     UUID;
BEGIN
  SELECT COUNT(*) INTO v_mastered
  FROM public.flashcards
  WHERE deck_id = NEW.deck_id AND status = 'mastered';

  SELECT COUNT(*) INTO v_total
  FROM public.flashcards
  WHERE deck_id = NEW.deck_id;

  SELECT document_id INTO v_doc_id
  FROM public.flashcard_decks
  WHERE id = NEW.deck_id;

  UPDATE public.flashcard_decks
  SET mastered_count = v_mastered, updated_at = NOW()
  WHERE id = NEW.deck_id;

  UPDATE public.progress
  SET
    flashcards_completed = v_mastered,
    flashcards_total     = v_total,
    last_activity_at     = NOW()
  WHERE user_id = NEW.user_id AND document_id = v_doc_id;

  PERFORM public.fn_recalculate_mastery(NEW.user_id, v_doc_id);
  RETURN NEW;
END;
$$;

-- ─────────────────────────────────────────
-- TRIGGERS
-- ─────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_users_updated_at        ON public.users;
DROP TRIGGER IF EXISTS trg_documents_updated_at    ON public.documents;
DROP TRIGGER IF EXISTS trg_notes_updated_at        ON public.notes;
DROP TRIGGER IF EXISTS trg_decks_updated_at        ON public.flashcard_decks;
DROP TRIGGER IF EXISTS trg_chat_sessions_updated   ON public.chat_sessions;
DROP TRIGGER IF EXISTS trg_quiz_attempt_progress   ON public.quiz_attempts;
DROP TRIGGER IF EXISTS trg_flashcard_mastery       ON public.flashcards;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.fn_updated_at();

CREATE TRIGGER trg_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.fn_updated_at();

CREATE TRIGGER trg_notes_updated_at
  BEFORE UPDATE ON public.notes
  FOR EACH ROW EXECUTE FUNCTION public.fn_updated_at();

CREATE TRIGGER trg_decks_updated_at
  BEFORE UPDATE ON public.flashcard_decks
  FOR EACH ROW EXECUTE FUNCTION public.fn_updated_at();

CREATE TRIGGER trg_chat_sessions_updated
  BEFORE UPDATE ON public.chat_sessions
  FOR EACH ROW EXECUTE FUNCTION public.fn_updated_at();

CREATE TRIGGER trg_quiz_attempt_progress
  AFTER INSERT ON public.quiz_attempts
  FOR EACH ROW EXECUTE FUNCTION public.fn_update_quiz_progress();

CREATE TRIGGER trg_flashcard_mastery
  AFTER UPDATE OF status ON public.flashcards
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.fn_sync_flashcard_mastery();

-- ─────────────────────────────────────────
-- STORAGE BUCKETS
-- Run these in Supabase Dashboard > Storage
-- ─────────────────────────────────────────
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES ('documents', 'documents', false, 10485760, ARRAY['application/pdf']);

-- Storage RLS: only service_role can access (server actions)
-- CREATE POLICY "service_role_only" ON storage.objects
--   FOR ALL TO service_role USING (bucket_id = 'documents');

-- ─────────────────────────────────────────
-- ATOMIC CREDIT INCREMENT
-- Single UPDATE avoids TOCTOU race on concurrent uploads
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.increment_user_credits(p_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.users
  SET credits_used = credits_used + 1
  WHERE id = p_user_id;
END;
$$;

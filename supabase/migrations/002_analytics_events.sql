-- ══════════════════════════════════════════════════════
-- NEXORA LEARN — Migration 002: Analytics Events Table
-- Run after 001_initial_schema.sql
-- ══════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  event       TEXT        NOT NULL,
  user_id     TEXT,           -- Clerk user ID (string, nullable for anonymous)
  document_id UUID,           -- Optional document reference (no FK — events survive deletion)
  properties  JSONB       NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for querying
CREATE INDEX IF NOT EXISTS idx_analytics_event      ON public.analytics_events(event);
CREATE INDEX IF NOT EXISTS idx_analytics_user_id    ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_doc_id     ON public.analytics_events(document_id);

-- RLS — service_role (used by server actions) bypasses this automatically
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "deny_direct_client_access" ON public.analytics_events
  FOR ALL USING (false);

-- Partition hint for future: analytics_events is append-only and high-volume.
-- Consider partitioning by month when row count exceeds 1M.

-- ============================================================
-- LINKEDIN PROFILE EXTENSIONS (Publications, Certifications, Honors)
-- Run in Supabase SQL Editor (idempotent, safe to re-run)
-- ============================================================

ALTER TABLE public.portfolio_settings
  ADD COLUMN IF NOT EXISTS publications_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS certifications_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS honors_json jsonb NOT NULL DEFAULT '[]'::jsonb;

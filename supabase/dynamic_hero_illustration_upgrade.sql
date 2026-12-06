-- ============================================================
-- DYNAMIC HERO ILLUSTRATION UPGRADE
-- Run in Supabase SQL Editor (idempotent, safe to re-run)
-- ============================================================

-- 1. New column on the settings singleton
ALTER TABLE public.portfolio_settings
  ADD COLUMN IF NOT EXISTS hero_illustration_url text;

-- 2. Allow GIF in the portfolio-assets bucket (animated illustrations)
--    Idempotent: re-asserts the full whitelist including favicon formats
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf',
  'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'
]::text[]
WHERE id = 'portfolio-assets';

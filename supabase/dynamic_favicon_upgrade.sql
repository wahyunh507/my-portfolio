-- ============================================================
-- DYNAMIC FAVICON UPGRADE
-- Run in Supabase SQL Editor (idempotent, safe to re-run)
-- ============================================================

-- 1. New column on the settings singleton
ALTER TABLE public.portfolio_settings
  ADD COLUMN IF NOT EXISTS favicon_url text;

-- 2. Allow favicon formats in the portfolio-assets bucket
--    (SVG is safe here: favicons render as images, scripts never execute)
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg', 'image/png', 'image/webp',
  'application/pdf',
  'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'
]::text[]
WHERE id = 'portfolio-assets';

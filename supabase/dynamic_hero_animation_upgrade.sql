-- ============================================================
-- DYNAMIC HERO ANIMATION UPGRADE
-- Run in Supabase SQL Editor (idempotent, safe to re-run)
-- ============================================================

-- 1. New config column on the settings singleton
ALTER TABLE public.portfolio_settings
  ADD COLUMN IF NOT EXISTS hero_visual_config jsonb NOT NULL DEFAULT '{}'::jsonb;

-- 2. Raise bucket limit to 15MB for high-quality animated GIFs
--    (keeps the full MIME whitelist intact)
UPDATE storage.buckets
SET file_size_limit   = 15728640,
    allowed_mime_types = ARRAY[
      'image/jpeg', 'image/png', 'image/webp', 'image/gif',
      'application/pdf',
      'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'
    ]::text[]
WHERE id = 'portfolio-assets';

-- 3. Seed default visual config on the singleton row
--    Only seeds when the config is still empty, so admin edits survive re-runs
UPDATE public.portfolio_settings
SET hero_visual_config = '{
  "mode": "animated_dashboard",
  "title_top": "PENS CAMPUS - DIGITAL TWIN MODEL",
  "status_badge": "SENSOR S1-S24 ONLINE",
  "devops_title": "AI DevOps & Automation Cluster",
  "devops_subtitle": "AGENTIC WORKFLOWS - OpenClaw",
  "iot_title": "IoT & Edge Devices",
  "iot_chip": "ESP8266 / Tuya",
  "throughput_label": "912 Mbps",
  "brand_watermark": "FUNASYNC",
  "initials": "WNH",
  "animation_speed": "normal"
}'::jsonb
WHERE id = 1
  AND (hero_visual_config IS NULL OR hero_visual_config = '{}'::jsonb);

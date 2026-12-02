-- Phase 10+ Enhancement: Homepage Offer Banner & Announcement Editor
-- Stores dynamic homepage promotional banner config + top announcement bar text in store_settings.

ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS announcement_text TEXT,
  ADD COLUMN IF NOT EXISTS homepage_offer JSONB;

-- ============================================================
-- Shikor (শিকড়) — Phase 4 Migration 003: Storage Buckets & Policies
-- ============================================================

-- Create public buckets with strict MIME and 5 MB size limits
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'product-images',
    'product-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'category-images',
    'category-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for intended storefront buckets
DROP POLICY IF EXISTS "Public can view product and category images" ON storage.objects;
CREATE POLICY "Public can view product and category images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('product-images', 'category-images'));

-- Admin-only upload
DROP POLICY IF EXISTS "Admins can upload product and category images" ON storage.objects;
CREATE POLICY "Admins can upload product and category images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('product-images', 'category-images')
    AND public.is_admin()
  );

-- Admin-only update
DROP POLICY IF EXISTS "Admins can update product and category images" ON storage.objects;
CREATE POLICY "Admins can update product and category images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('product-images', 'category-images')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('product-images', 'category-images')
    AND public.is_admin()
  );

-- Admin-only delete
DROP POLICY IF EXISTS "Admins can delete product and category images" ON storage.objects;
CREATE POLICY "Admins can delete product and category images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('product-images', 'category-images')
    AND public.is_admin()
  );

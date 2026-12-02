-- ============================================================
-- Shikor (শিকড়) — Phase 4 Migration 005: Fix Role Guard for SQL Editor Bootstrapping
-- ============================================================
-- Allows trusted DB roles (postgres, supabase_admin, service_role) in SQL Editor
-- to promote the initial admin while still blocking API role escalation.
-- ============================================================

CREATE OR REPLACE FUNCTION public.prevent_non_admin_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role
     AND current_user NOT IN ('postgres', 'supabase_admin', 'service_role')
     AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only administrators can change user roles.';
  END IF;
  RETURN NEW;
END;
$$;


-- Drop the SECURITY DEFINER views (flagged by linter)
DROP VIEW IF EXISTS public.public_profiles;
DROP VIEW IF EXISTS public.public_beneficiaries;

-- Snapshot names on donations so we don't have to read other users' profiles to display
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS beneficiary_name text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS donor_name text;

-- Backfill
UPDATE public.donations d
SET beneficiary_name = p.full_name
FROM public.beneficiaries b
JOIN public.profiles p ON p.user_id = b.user_id
WHERE d.beneficiary_id = b.id AND d.beneficiary_name IS NULL;

UPDATE public.donations d
SET donor_name = p.full_name
FROM public.profiles p
WHERE p.user_id = d.donor_id AND d.donor_name IS NULL;

-- Safe public listing of verified beneficiaries (only non-sensitive columns)
CREATE OR REPLACE FUNCTION public.list_verified_beneficiaries()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  verification_status text,
  financial_status text,
  family_size integer,
  occupation text,
  state text,
  district text,
  pincode text,
  story text,
  required_amount numeric,
  received_amount numeric,
  created_at timestamptz,
  updated_at timestamptz,
  full_name text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT b.id, b.user_id, b.verification_status, b.financial_status,
         b.family_size, b.occupation, b.state, b.district, b.pincode,
         b.story, b.required_amount, b.received_amount, b.created_at, b.updated_at,
         p.full_name
  FROM public.beneficiaries b
  JOIN public.profiles p ON p.user_id = b.user_id
  WHERE b.verification_status = 'verified'
$$;

REVOKE ALL ON FUNCTION public.list_verified_beneficiaries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_verified_beneficiaries() TO anon, authenticated;

-- Tighten has_role: signed-in users only
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

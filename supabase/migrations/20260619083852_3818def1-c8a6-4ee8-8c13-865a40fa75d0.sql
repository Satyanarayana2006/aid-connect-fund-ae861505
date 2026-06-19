
-- 1) Roles table + has_role()
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

-- 2) Migrate existing admins from profiles.user_type
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, 'admin'::public.app_role
FROM public.profiles
WHERE user_type = 'admin'
ON CONFLICT (user_id, role) DO NOTHING;

-- 3) Replace admin policies to use has_role()
DROP POLICY IF EXISTS "Admins can update any beneficiary profile" ON public.beneficiaries;
CREATE POLICY "Admins can update any beneficiary profile"
  ON public.beneficiaries FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can view all donations" ON public.donations;
CREATE POLICY "Admins can view all donations"
  ON public.donations FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 4) Lock user_type so users cannot self-promote
-- Demote any lingering admins on profiles back to 'donor' before tightening the check
UPDATE public.profiles SET user_type = 'donor' WHERE user_type NOT IN ('donor','beneficiary');

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_user_type_check CHECK (user_type IN ('donor','beneficiary'));

CREATE OR REPLACE FUNCTION public.prevent_user_type_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.user_type IS DISTINCT FROM OLD.user_type THEN
    NEW.user_type := OLD.user_type;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_prevent_user_type_change ON public.profiles;
CREATE TRIGGER profiles_prevent_user_type_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_user_type_change();

-- 5) Restrict profiles SELECT to owner (+ admin); expose public-safe view
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE VIEW public.public_profiles AS
SELECT user_id, full_name FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- 6) Beneficiaries: hide sensitive columns from the public; expose safe view
DROP POLICY IF EXISTS "Beneficiaries are viewable by everyone" ON public.beneficiaries;

DROP POLICY IF EXISTS "Owners can view their beneficiary record" ON public.beneficiaries;
CREATE POLICY "Owners can view their beneficiary record"
  ON public.beneficiaries FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all beneficiary records" ON public.beneficiaries;
CREATE POLICY "Admins can view all beneficiary records"
  ON public.beneficiaries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE VIEW public.public_beneficiaries AS
SELECT
  b.id,
  b.user_id,
  b.verification_status,
  b.financial_status,
  b.family_size,
  b.occupation,
  b.state,
  b.district,
  b.pincode,
  b.story,
  b.required_amount,
  b.received_amount,
  b.created_at,
  b.updated_at,
  p.full_name
FROM public.beneficiaries b
JOIN public.profiles p ON p.user_id = b.user_id
WHERE b.verification_status = 'verified';

GRANT SELECT ON public.public_beneficiaries TO anon, authenticated;

-- 7) Donations: remove user-side UPDATE entirely (server-only via edge functions)
DROP POLICY IF EXISTS "Users can update their own donations" ON public.donations;

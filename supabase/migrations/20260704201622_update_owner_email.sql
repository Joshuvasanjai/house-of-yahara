/*
# Update owner email to fashionhouseyahara@gmail.com

Updates the set_owner_admin trigger function to grant admin to the new
owner email (fashionhouseyahara@gmail.com) instead of the old one.
*/

CREATE OR REPLACE FUNCTION public.set_owner_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = NEW.id AND email = 'fashionhouseyahara@gmail.com'
  ) THEN
    NEW.is_admin := true;
  END IF;
  RETURN NEW;
END;
$$;

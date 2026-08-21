/*
# Auto-grant admin to owner email

Creates a trigger that sets profiles.is_admin = true when a new profile
is created for the configured owner email (houseofyahara@gmail.com).
This ensures the store owner gets admin access automatically on first login.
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
    WHERE id = NEW.id AND email = 'houseofyahara@gmail.com'
  ) THEN
    NEW.is_admin := true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_owner_admin ON profiles;
CREATE TRIGGER trg_set_owner_admin
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_owner_admin();

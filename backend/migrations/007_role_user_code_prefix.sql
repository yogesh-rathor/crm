CREATE OR REPLACE FUNCTION public.sync_user_code_role_prefix()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  role_prefix TEXT;
  sequence_number BIGINT;
BEGIN
  role_prefix := CASE NEW.role
    WHEN 'owner' THEN 'OWN'
    WHEN 'developer' THEN 'DEV'
    WHEN 'sales' THEN 'SLS'
    ELSE 'USR'
  END;

  IF NEW.user_code IS NULL OR NEW.user_code !~ '[0-9]+$' THEN
    sequence_number := NEXTVAL('public.users_user_code_seq');
  ELSE
    sequence_number := SUBSTRING(NEW.user_code FROM '([0-9]+)$')::BIGINT;
  END IF;

  NEW.user_code := role_prefix || '-' || TO_CHAR(sequence_number, 'FM0000');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS users_role_user_code_prefix ON public.users;
CREATE TRIGGER users_role_user_code_prefix
  BEFORE INSERT OR UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.sync_user_code_role_prefix();

UPDATE public.users
SET user_code = CASE role
  WHEN 'owner' THEN 'OWN'
  WHEN 'developer' THEN 'DEV'
  WHEN 'sales' THEN 'SLS'
  ELSE 'USR'
END || '-' || SUBSTRING(user_code FROM '([0-9]+)$')
WHERE user_code ~ '^[A-Z]{3}-[0-9]+$';

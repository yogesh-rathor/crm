CREATE SEQUENCE IF NOT EXISTS public.users_user_code_seq;

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS user_code TEXT;

WITH existing_codes AS (
  SELECT COALESCE(MAX(SUBSTRING(user_code FROM 5)::BIGINT), 0) AS last_number
  FROM public.users
  WHERE user_code ~ '^SLS-[0-9]+$'
), numbered_users AS (
  SELECT
    id,
    existing_codes.last_number + ROW_NUMBER() OVER (ORDER BY created_at NULLS FIRST, id) AS sequence_number
  FROM public.users
  CROSS JOIN existing_codes
  WHERE user_code IS NULL
)
UPDATE public.users AS users
SET user_code = 'SLS-' || TO_CHAR(numbered_users.sequence_number, 'FM0000')
FROM numbered_users
WHERE users.id = numbered_users.id;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_user_code_key'
      AND conrelid = 'public.users'::regclass
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_user_code_key UNIQUE (user_code);
  END IF;
END;
$$;

ALTER TABLE public.users
  ALTER COLUMN user_code SET DEFAULT ('SLS-' || TO_CHAR(NEXTVAL('public.users_user_code_seq'), 'FM0000')),
  ALTER COLUMN user_code SET NOT NULL;

SELECT SETVAL(
  'public.users_user_code_seq',
  COALESCE((
    SELECT MAX(SUBSTRING(user_code FROM 5)::BIGINT)
    FROM public.users
    WHERE user_code ~ '^SLS-[0-9]+$'
  ), 0) + 1,
  false
);

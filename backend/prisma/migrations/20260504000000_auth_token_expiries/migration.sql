-- Add token-expiry columns + a separate password-reset token to the users table.
-- All new columns are nullable so this migration is non-destructive on existing rows.

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "verificationTokenExpiresAt"  TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "passwordResetToken"          TEXT,
  ADD COLUMN IF NOT EXISTS "passwordResetTokenExpiresAt" TIMESTAMP(3);

-- Unique constraint on the new password reset token (if not already present).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'users_passwordResetToken_key'
  ) THEN
    ALTER TABLE "users"
      ADD CONSTRAINT "users_passwordResetToken_key" UNIQUE ("passwordResetToken");
  END IF;
END $$;

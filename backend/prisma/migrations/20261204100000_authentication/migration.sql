CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'ADMIN');

ALTER TABLE "User"
  ADD COLUMN "email" VARCHAR(254),
  ADD COLUMN "passwordHash" VARCHAR(255),
  ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'MEMBER';

UPDATE "User"
SET "email" = "id" || '@legacy.khmer-table.local',
    "passwordHash" = '!legacy-account-must-register-a-new-password!';

ALTER TABLE "User"
  ALTER COLUMN "email" SET NOT NULL,
  ALTER COLUMN "passwordHash" SET NOT NULL;

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

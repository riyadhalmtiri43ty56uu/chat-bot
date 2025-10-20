-- AlterTable
ALTER TABLE "Message" ALTER COLUMN "deleted_at" DROP NOT NULL,
ALTER COLUMN "deleted_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "phone" DROP NOT NULL;

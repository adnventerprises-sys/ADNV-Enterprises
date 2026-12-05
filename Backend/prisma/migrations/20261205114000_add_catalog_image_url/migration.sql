-- AlterTable
ALTER TABLE "industries" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "services" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT;

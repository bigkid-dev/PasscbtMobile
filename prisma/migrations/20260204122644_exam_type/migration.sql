-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ExamType" ADD VALUE 'KNOWLEDGE';
ALTER TYPE "ExamType" ADD VALUE 'SPEED';

-- AlterTable
ALTER TABLE "Exam" ADD COLUMN     "type" "ExamType" NOT NULL DEFAULT 'STANDARD';

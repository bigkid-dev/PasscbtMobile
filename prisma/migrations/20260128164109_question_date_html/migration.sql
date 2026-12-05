/*
  Warnings:

  - The values [SPEED] on the enum `ExamType` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "DifficultyLevel" AS ENUM ('Easy', 'Medium', 'Hard');

-- AlterEnum
BEGIN;
CREATE TYPE "ExamType_new" AS ENUM ('STANDARD', 'AI_PREDICTED', 'SIMULATION');
ALTER TABLE "public"."Question" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "Question" ALTER COLUMN "type" TYPE "ExamType_new" USING ("type"::text::"ExamType_new");
ALTER TYPE "ExamType" RENAME TO "ExamType_old";
ALTER TYPE "ExamType_new" RENAME TO "ExamType";
DROP TYPE "public"."ExamType_old";
ALTER TABLE "Question" ALTER COLUMN "type" SET DEFAULT 'STANDARD';
COMMIT;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "difficulty" "DifficultyLevel" NOT NULL DEFAULT 'Easy',
ADD COLUMN     "html" TEXT,
ADD COLUMN     "year" DATE;

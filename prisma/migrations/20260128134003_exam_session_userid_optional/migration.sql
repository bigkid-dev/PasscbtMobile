-- DropForeignKey
ALTER TABLE "ExamSession" DROP CONSTRAINT "ExamSession_userId_fkey";

-- AlterTable
ALTER TABLE "ExamSession" ALTER COLUMN "userId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "ExamSession" ADD CONSTRAINT "ExamSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

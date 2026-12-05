/*
  Warnings:

  - Added the required column `userId` to the `ExamSession` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ExamSession" DROP CONSTRAINT "ExamSession_studentId_fkey";

-- DropIndex
DROP INDEX "ExamSession_studentId_examId_idx";

-- AlterTable
ALTER TABLE "ExamSession" ADD COLUMN     "userId" TEXT NOT NULL,
ALTER COLUMN "studentId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "ExamSession_userId_examId_idx" ON "ExamSession"("userId", "examId");

-- AddForeignKey
ALTER TABLE "ExamSession" ADD CONSTRAINT "ExamSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamSession" ADD CONSTRAINT "ExamSession_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE SET NULL ON UPDATE CASCADE;

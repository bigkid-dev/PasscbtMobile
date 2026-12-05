-- AlterTable
ALTER TABLE "Exam" ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "timeTaken" INTEGER,
ADD COLUMN     "userId" TEXT;

-- AlterTable
ALTER TABLE "ExamSession" ADD COLUMN     "isComplete" BOOLEAN;

-- AddForeignKey
ALTER TABLE "Exam" ADD CONSTRAINT "Exam_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

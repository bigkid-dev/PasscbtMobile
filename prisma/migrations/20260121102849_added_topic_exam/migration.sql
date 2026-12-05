/*
  Warnings:

  - A unique constraint covering the columns `[topicId]` on the table `Exam` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Exam" ADD COLUMN     "topicId" TEXT,
ALTER COLUMN "class" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Exam_topicId_key" ON "Exam"("topicId");

-- AddForeignKey
ALTER TABLE "Exam" ADD CONSTRAINT "Exam_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

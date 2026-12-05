/*
  Warnings:

  - A unique constraint covering the columns `[userId,topicId]` on the table `TopicCompletion` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lastActiveAt" TIMESTAMP(3),
ADD COLUMN     "totalStudyMinutes" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "TopicCompletion_userId_topicId_key" ON "TopicCompletion"("userId", "topicId");

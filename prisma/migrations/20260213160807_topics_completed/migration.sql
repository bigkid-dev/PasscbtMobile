-- CreateTable
CREATE TABLE "TopicsCompleted" (
    "id" TEXT NOT NULL,
    "topicId" TEXT,
    "userId" TEXT,
    "subjectId" TEXT,
    "isComplete" BOOLEAN NOT NULL DEFAULT false,
    "lastViewed" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TopicsCompleted_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "TopicsCompleted" ADD CONSTRAINT "TopicsCompleted_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicsCompleted" ADD CONSTRAINT "TopicsCompleted_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicsCompleted" ADD CONSTRAINT "TopicsCompleted_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

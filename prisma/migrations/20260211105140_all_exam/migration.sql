-- CreateTable
CREATE TABLE "AllExam" (
    "id" TEXT NOT NULL,
    "examsId" JSONB,
    "totalScore" INTEGER,
    "userId" TEXT NOT NULL,

    CONSTRAINT "AllExam_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AllExam" ADD CONSTRAINT "AllExam_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

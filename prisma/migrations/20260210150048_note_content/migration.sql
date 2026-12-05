-- CreateEnum
CREATE TYPE "ContentType" AS ENUM ('KEYCONCEPT', 'PARAGRAPH', 'VISUAL', 'QUIZ', 'HEADING', 'LIST');

-- CreateTable
CREATE TABLE "NoteContent" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "keyTerms" JSONB NOT NULL,
    "examTips" TEXT NOT NULL DEFAULT '',
    "memoryTrick" TEXT NOT NULL DEFAULT '',
    "html" TEXT,
    "topicId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NoteContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NoteSubContent" (
    "id" TEXT NOT NULL,
    "order" INTEGER,
    "content" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "keyTerms" JSONB NOT NULL,
    "examTips" TEXT NOT NULL DEFAULT '',
    "memoryTrick" TEXT NOT NULL DEFAULT '',
    "html" TEXT,
    "type" TEXT,
    "subtopicId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "noteContentId" TEXT NOT NULL,

    CONSTRAINT "NoteSubContent_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "NoteContent" ADD CONSTRAINT "NoteContent_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteSubContent" ADD CONSTRAINT "NoteSubContent_subtopicId_fkey" FOREIGN KEY ("subtopicId") REFERENCES "Subtopic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteSubContent" ADD CONSTRAINT "NoteSubContent_noteContentId_fkey" FOREIGN KEY ("noteContentId") REFERENCES "NoteContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

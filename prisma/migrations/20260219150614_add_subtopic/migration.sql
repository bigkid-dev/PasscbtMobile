-- AlterTable
ALTER TABLE "NoteSubContent" ADD COLUMN     "subtopicId" TEXT;

-- AddForeignKey
ALTER TABLE "NoteSubContent" ADD CONSTRAINT "NoteSubContent_subtopicId_fkey" FOREIGN KEY ("subtopicId") REFERENCES "Subtopic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

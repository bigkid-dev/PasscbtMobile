/*
  Warnings:

  - You are about to drop the column `subtopicId` on the `NoteSubContent` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "NoteSubContent" DROP CONSTRAINT "NoteSubContent_subtopicId_fkey";

-- AlterTable
ALTER TABLE "NoteSubContent" DROP COLUMN "subtopicId";

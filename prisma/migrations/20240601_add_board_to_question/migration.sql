-- CreateEnum
DO $$ BEGIN
    CREATE TYPE "Board" AS ENUM ('JAMB', 'WAEC', 'NECO', 'GCE', 'POST_UTME');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN IF NOT EXISTS "board" "Board" NOT NULL DEFAULT 'JAMB';

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Question_board_idx" ON "Question"("board");
CREATE INDEX IF NOT EXISTS "Question_board_subjectName_idx" ON "Question"("board", "subjectName");
CREATE INDEX IF NOT EXISTS "Question_board_year_idx" ON "Question"("board", "year");

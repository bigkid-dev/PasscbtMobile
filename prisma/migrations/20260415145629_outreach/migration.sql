/*
  Warnings:

  - You are about to drop the `UserOutreach` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "UserOutreach";

-- CreateTable
CREATE TABLE "Outreach" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Outreach_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Outreach_email_key" ON "Outreach"("email");

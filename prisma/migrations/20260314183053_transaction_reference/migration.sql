-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "isPending" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "referenceId" TEXT;

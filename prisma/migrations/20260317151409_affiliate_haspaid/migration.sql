-- AlterTable
ALTER TABLE "Affiliate" ADD COLUMN     "pendingAmount" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "hasPaid" BOOLEAN NOT NULL DEFAULT false;

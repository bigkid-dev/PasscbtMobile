/*
  Warnings:

  - You are about to drop the column `firstName` on the `Transaction` table. All the data in the column will be lost.
  - You are about to drop the column `lastName` on the `Transaction` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Affiliate" ADD COLUMN     "acctName" TEXT,
ADD COLUMN     "password" TEXT;

-- AlterTable
ALTER TABLE "Transaction" DROP COLUMN "firstName",
DROP COLUMN "lastName";

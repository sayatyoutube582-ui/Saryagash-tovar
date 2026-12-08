-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "extraDiscount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "paidAt" TIMESTAMP(3);

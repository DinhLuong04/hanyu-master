-- AlterTable
ALTER TABLE "User" ADD COLUMN     "passwordReviewedAt" TIMESTAMP(3),
ADD COLUMN     "sessionVersion" INTEGER NOT NULL DEFAULT 0;

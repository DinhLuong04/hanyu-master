-- CreateTable
CREATE TABLE "AccountDeletionGuard" (
    "userId" TEXT NOT NULL,
    "failures" INTEGER NOT NULL DEFAULT 0,
    "lastAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lockedUntil" TIMESTAMP(3),

    CONSTRAINT "AccountDeletionGuard_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "AccountDeletionGuard" ADD CONSTRAINT "AccountDeletionGuard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

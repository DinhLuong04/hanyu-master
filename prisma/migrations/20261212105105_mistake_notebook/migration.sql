-- CreateTable
CREATE TABLE "Mistake" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonStepId" TEXT NOT NULL,
    "userAnswer" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "lastMadeAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "Mistake_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Mistake_userId_lastMadeAt_idx" ON "Mistake"("userId", "lastMadeAt");

-- CreateIndex
CREATE UNIQUE INDEX "Mistake_userId_lessonStepId_key" ON "Mistake"("userId", "lessonStepId");

-- AddForeignKey
ALTER TABLE "Mistake" ADD CONSTRAINT "Mistake_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mistake" ADD CONSTRAINT "Mistake_lessonStepId_fkey" FOREIGN KEY ("lessonStepId") REFERENCES "LessonStep"("id") ON DELETE CASCADE ON UPDATE CASCADE;

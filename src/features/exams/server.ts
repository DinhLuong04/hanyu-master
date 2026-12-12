import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { scoreExam } from "./scoring";

/** Caller holds the attempt row lock and has checked the owner. */
export async function finishAttempt(tx: Prisma.TransactionClient, attemptId: string, userId: string, now: Date) {
  const attempt = await tx.examAttempt.findFirst({ where: { id: attemptId, userId }, include: { exam: { include: { questions: true } }, answers: true } });
  if (!attempt) return null;
  if (attempt.status === "COMPLETED") return attempt.score;
  const score = scoreExam(attempt.exam.questions, attempt.answers);
  await tx.examAttempt.update({ where: { id: attempt.id }, data: { status: "COMPLETED", score, completedAt: now } });
  return score;
}

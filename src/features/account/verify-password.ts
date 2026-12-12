import "server-only";
import { compare } from "bcryptjs";
import type { Prisma } from "@/generated/prisma/client";

const windowMs = 15 * 60_000;

/** Caller runs this inside a transaction; the user row remains locked until it finishes. */
export async function verifySensitivePassword(tx: Prisma.TransactionClient, userId: string, password: string) {
  await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
  const user = await tx.user.findUnique({ where: { id: userId }, select: { email: true, passwordHash: true } });
  if (!user?.passwordHash) return { status: "missing" as const };
  const now = new Date();
  const guard = await tx.accountDeletionGuard.findUnique({ where: { userId } });
  if (guard?.lockedUntil && guard.lockedUntil > now) return { status: "locked" as const };
  if (!(await compare(password, user.passwordHash))) {
    const failures = guard && now.getTime() - guard.lastAttemptAt.getTime() < windowMs ? guard.failures + 1 : 1;
    const data = { failures, lastAttemptAt: now, lockedUntil: failures >= 5 ? new Date(now.getTime() + windowMs) : null };
    await tx.accountDeletionGuard.upsert({ where: { userId }, create: { userId, ...data }, update: data });
    return { status: "invalid" as const };
  }
  return { status: "ok" as const, email: user.email };
}

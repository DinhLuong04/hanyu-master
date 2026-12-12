import "server-only";
import { createHmac } from "node:crypto";
import { compare, hash } from "bcryptjs";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const windowMs = 15 * 60_000;
let dummyHash: Promise<string> | undefined;

export function throttleId(purpose: "login" | "register", email: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required for authentication.");
  return createHmac("sha256", secret).update(`${purpose}:${email.trim().toLowerCase()}`).digest("hex");
}

async function prepare(id: string, tx: Prisma.TransactionClient) {
  const now = new Date();
  const expired = new Date(now.getTime() - 7 * 24 * 60 * 60_000);
  await tx.$executeRaw`DELETE FROM "AuthThrottle" WHERE id IN (SELECT id FROM "AuthThrottle" WHERE "updatedAt" < ${expired} ORDER BY "updatedAt" LIMIT 100 FOR UPDATE SKIP LOCKED)`;
  await tx.$executeRaw`INSERT INTO "AuthThrottle" (id, attempts, "windowStartedAt", "updatedAt") VALUES (${id}, 0, ${now}, ${now}) ON CONFLICT (id) DO NOTHING`;
  await tx.$queryRaw`SELECT id FROM "AuthThrottle" WHERE id = ${id} FOR UPDATE`;
  const record = await tx.authThrottle.findUniqueOrThrow({ where: { id } });
  return { now: new Date(), record };
}

export async function authenticateCredentials(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const id = throttleId("login", normalized);
  return prisma.$transaction(async (tx) => {
    const { now, record } = await prepare(id, tx);
    if (record.blockedUntil && record.blockedUntil > now) return null;
    const user = await tx.user.findUnique({ where: { email: normalized }, select: { id: true, name: true, email: true, passwordHash: true, sessionVersion: true } });
    const fallback = user?.passwordHash ?? await (dummyHash ??= hash("hanyu-dummy-not-an-account", 12));
    const valid = await compare(password, fallback);
    if (valid && user?.passwordHash) {
      await tx.authThrottle.delete({ where: { id } });
      return { id: user.id, name: user.name, email: user.email, sessionVersion: user.sessionVersion };
    }
    const attempts = now.getTime() - record.windowStartedAt.getTime() < windowMs ? record.attempts + 1 : 1;
    await tx.authThrottle.update({ where: { id }, data: { attempts, windowStartedAt: attempts === 1 ? now : record.windowStartedAt, blockedUntil: attempts >= 5 ? new Date(now.getTime() + windowMs) : null } });
    return null;
  }, { timeout: 15_000 });
}

export async function reserveRegistration(email: string) {
  const id = throttleId("register", email);
  return prisma.$transaction(async (tx) => {
    const { now, record } = await prepare(id, tx);
    if (record.blockedUntil && record.blockedUntil > now) return false;
    const attempts = now.getTime() - record.windowStartedAt.getTime() < windowMs ? record.attempts + 1 : 1;
    await tx.authThrottle.update({ where: { id }, data: { attempts, windowStartedAt: attempts === 1 ? now : record.windowStartedAt, blockedUntil: attempts >= 3 ? new Date(now.getTime() + windowMs) : null } });
    return true;
  });
}

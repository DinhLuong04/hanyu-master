import "dotenv/config";
import { randomBytes, randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { authenticateCredentials, reserveRegistration, throttleId } from "./throttle";

const email = `throttle-${randomUUID()}@example.test`;
const password = randomBytes(18).toString("hex");
const legacyEmail = `legacy-${randomUUID()}@example.test`;
const legacyPassword = randomBytes(40).toString("hex");
let userId = "";
let legacyUserId = "";

beforeAll(async () => {
  const user = await prisma.user.create({ data: { email, passwordHash: await hash(password, 12) }, select: { id: true } });
  userId = user.id;
  const legacy = await prisma.user.create({ data: { email: legacyEmail, passwordHash: await hash(legacyPassword, 12) }, select: { id: true } });
  legacyUserId = legacy.id;
});

afterAll(async () => {
  await prisma.authThrottle.deleteMany({ where: { id: { in: [throttleId("login", email), throttleId("register", email), throttleId("login", legacyEmail)] } } });
  if (userId || legacyUserId) await prisma.user.deleteMany({ where: { id: { in: [userId, legacyUserId] } } });
  await prisma.$disconnect();
});

describe("authentication throttles against PostgreSQL", () => {
  it("serializes failures and temporarily locks the same account", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => authenticateCredentials(email, "not-the-password")));
    expect(results).toEqual([null, null, null, null, null]);
    expect(await authenticateCredentials(email, password)).toBeNull();
    const record = await prisma.authThrottle.findUniqueOrThrow({ where: { id: throttleId("login", email) } });
    expect(record.attempts).toBe(5);
    expect(record.blockedUntil!.getTime()).toBeGreaterThan(Date.now());
    expect(record.id).not.toContain(email);
  });

  it("allows successful login after expiry and clears the login counter", async () => {
    await prisma.authThrottle.update({ where: { id: throttleId("login", email) }, data: { blockedUntil: new Date(Date.now() - 1), windowStartedAt: new Date(Date.now() - 16 * 60_000) } });
    expect((await authenticateCredentials(email, password))?.id).toBe(userId);
    expect(await prisma.authThrottle.findUnique({ where: { id: throttleId("login", email) } })).toBeNull();
  });

  it("limits registration attempts for the same normalized email", async () => {
    expect(await reserveRegistration(email)).toBe(true);
    expect(await reserveRegistration(email.toUpperCase())).toBe(true);
    expect(await reserveRegistration(email)).toBe(true);
    expect(await reserveRegistration(email)).toBe(false);
  });

  it("keeps legacy accounts with passwords longer than 72 bytes able to sign in", async () => {
    expect((await authenticateCredentials(legacyEmail, legacyPassword))?.id).toBe(legacyUserId);
  });
});

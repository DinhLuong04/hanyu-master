import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ userId: "" }));
vi.mock("@/auth", () => ({ auth: async () => state.userId ? { user: { id: state.userId } } : null }));

import { POST } from "@/app/api/mistakes/[id]/review/route";
import { prisma } from "@/lib/prisma";

const users: string[] = [];
let mistakeId = "";
let correct = "";
let wrong = "";
const post = (id: string, answer: string) => POST(new Request("http://localhost/api/mistakes/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer }) }), { params: Promise.resolve({ id }) });

beforeAll(async () => {
  const step = await prisma.lessonStep.findFirstOrThrow({ where: { type: "QUIZ", lesson: { published: true, curriculum: { status: "PUBLISHED" } } }, select: { id: true, options: true, correctAnswer: true } });
  correct = step.correctAnswer!;
  wrong = step.options.find((option) => option !== correct)!;
  if (!correct || !wrong) throw new Error("Sample quiz needs at least one correct and one incorrect option");
  for (let i = 0; i < 2; i++) {
    const user = await prisma.user.create({ data: { email: `mistake-review-${randomUUID()}@example.test` }, select: { id: true } });
    users.push(user.id);
  }
  const mistake = await prisma.mistake.create({ data: { userId: users[0], lessonStepId: step.id, userAnswer: wrong } });
  mistakeId = mistake.id;
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { id: { in: users } } });
  await prisma.$disconnect();
});

describe("mistake review", () => {
  it("enforces ownership and validates answers", async () => {
    state.userId = "";
    expect((await post(mistakeId, wrong)).status).toBe(401);
    state.userId = users[1];
    expect((await post(mistakeId, wrong)).status).toBe(404);
    state.userId = users[0];
    expect((await post(mistakeId, "not-an-option")).status).toBe(400);
    expect((await prisma.mistake.findUniqueOrThrow({ where: { id: mistakeId } })).count).toBe(1);
  });

  it("counts wrong attempts, resolves a correct answer and retains history", async () => {
    state.userId = users[0];
    const incorrect = await Promise.all([post(mistakeId, wrong), post(mistakeId, wrong)]);
    expect((await Promise.all(incorrect.map((response) => response.json()))).every((result) => result.correct === false)).toBe(true);
    expect((await prisma.mistake.findUniqueOrThrow({ where: { id: mistakeId } })).count).toBe(3);
    const responses = await Promise.all([post(mistakeId, correct), post(mistakeId, correct)]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    const saved = await prisma.mistake.findUniqueOrThrow({ where: { id: mistakeId } });
    expect(saved.resolvedAt).not.toBeNull();
    expect(saved.count).toBe(3);
    expect(saved.userAnswer).toBe(wrong);
    expect((await post(mistakeId, wrong)).status).toBe(409);
  });
});

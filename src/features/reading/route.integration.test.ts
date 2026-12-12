import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ userId: "" }));
vi.mock("@/auth", () => ({ auth: async () => state.userId ? { user: { id: state.userId } } : null }));

import { POST } from "@/app/api/reading/[slug]/answer/route";
import { GET as exportAccount } from "@/app/api/account/export/route";
import { publicPassage } from "@/features/reading/content";
import { prisma } from "@/lib/prisma";

const ids: string[] = [];
const context = { params: Promise.resolve({ slug: "chao-hoi" }) };
const post = (answer: string, slug = "chao-hoi") => POST(new Request("http://localhost/api/reading/answer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer }) }), { params: Promise.resolve({ slug }) });

beforeAll(async () => {
  for (let i = 0; i < 2; i++) {
    const user = await prisma.user.create({ data: { email: `reading-test-${randomUUID()}@example.test` }, select: { id: true } });
    ids.push(user.id);
  }
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});

describe("reading progress against PostgreSQL", () => {
  it("does not expose the expected answer with public content", () => {
    const passage = publicPassage("chao-hoi");
    expect(passage).not.toHaveProperty("correctAnswer");
    expect(publicPassage("__proto__")).toBeNull();
  });

  it("requires authentication and validates passage and answer", async () => {
    state.userId = "";
    expect((await post("你好")).status).toBe(401);
    state.userId = ids[0];
    expect((await post("你好", "missing")).status).toBe(404);
    expect((await post("other")).status).toBe(400);
    const malformed = await POST(new Request("http://localhost/api/reading/answer", { method: "POST", body: "{" }), context);
    expect(malformed.status).toBe(400);
    expect(await prisma.readingProgress.count({ where: { userId: ids[0] } })).toBe(0);
  });

  it("persists concurrent attempts without losing completion and isolates exports", async () => {
    state.userId = ids[0];
    const answers = ["谢谢", "你好", "再见", "谢谢"];
    const responses = await Promise.all(answers.map((answer) => post(answer)));
    expect(responses.every((response) => response.status === 200)).toBe(true);
    expect((await Promise.all(responses.map((response) => response.json()))).filter((response) => response.correct)).toHaveLength(1);
    const progress = await prisma.readingProgress.findUniqueOrThrow({ where: { userId_passageSlug: { userId: ids[0], passageSlug: "chao-hoi" } } });
    expect(progress.attempts).toBe(4);
    expect(progress.completedAt).not.toBeNull();
    const firstExport = await (await exportAccount()).json();
    expect(firstExport.reading).toHaveLength(1);
    expect(firstExport.reading[0].attempts).toBe(4);
    state.userId = ids[1];
    expect((await (await exportAccount()).json()).reading).toEqual([]);
    expect((await post("谢谢")).status).toBe(200);
    expect(await prisma.readingProgress.count({ where: { userId: ids[1], completedAt: null } })).toBe(1);
    await prisma.user.delete({ where: { id: ids[0] } });
    expect(await prisma.readingProgress.count({ where: { userId: ids[0] } })).toBe(0);
  });
});

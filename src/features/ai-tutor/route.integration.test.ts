import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ userId: "", calls: 0 }));
vi.mock("@/auth", () => ({ auth: async () => state.userId ? { user: { id: state.userId } } : null }));
vi.mock("@/features/ai-tutor/provider", () => ({
  OpenAITutorProvider: class {
    async *stream() {
      state.calls++;
      yield { type: "delta", text: "你好" };
      yield { type: "completed", inputTokens: 10, outputTokens: 3 };
    }
  },
}));

import { POST } from "@/app/api/ai-tutor/route";
import { prisma } from "@/lib/prisma";

const ids: string[] = [];
let firstUser = "";
let secondUser = "";
let conversationId = "";
const post = (body: object) => POST(new Request("http://localhost/api/ai-tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }));

beforeAll(async () => {
  vi.stubEnv("OPENAI_API_KEY", "test-only-key");
  vi.stubEnv("OPENAI_MODEL", "test-model");
  for (let i = 0; i < 2; i++) {
    const user = await prisma.user.create({ data: { email: `ai-e2e-${randomUUID()}@example.test` }, select: { id: true } });
    ids.push(user.id);
  }
  [firstUser, secondUser] = ids;
});

afterAll(async () => {
  if (ids.length) await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
  vi.unstubAllEnvs();
});

describe("AI tutor route against PostgreSQL with a test provider", () => {
  it("rejects requests without a session", async () => {
    state.userId = "";
    expect((await post({ message: "Xin chào" })).status).toBe(401);
    expect(state.calls).toBe(0);
  });

  it("streams and persists an owned conversation and provider usage", async () => {
    state.userId = firstUser;
    const response = await post({ message: "Xin chào" });
    expect(response.status).toBe(200);
    const events = (await response.text()).trim().split("\n").map((line) => JSON.parse(line));
    expect(events.map((event) => event.type)).toEqual(["start", "delta", "done"]);
    conversationId = events[0].conversationId;
    const stored = await prisma.aIConversation.findFirst({ where: { id: conversationId, userId: firstUser }, include: { messages: true, requests: true } });
    expect(stored?.messages.map((message) => message.role).sort()).toEqual(["ASSISTANT", "USER"]);
    expect(stored?.requests[0]).toMatchObject({ status: "COMPLETED", inputTokens: 10, outputTokens: 3 });
  });

  it("rejects another learner's conversation before calling the provider", async () => {
    state.userId = secondUser;
    const response = await post({ conversationId, message: "Tiếp tục" });
    expect(response.status).toBe(404);
    expect(state.calls).toBe(1);
  });

  it("serializes concurrent requests and enforces the per-minute limit", async () => {
    state.userId = firstUser;
    const responses = await Promise.all([post({ message: "Một" }), post({ message: "Hai" })]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 429]);
    await Promise.all(responses.filter((response) => response.status === 200).map((response) => response.text()));
    expect(state.calls).toBe(2);
  });
});

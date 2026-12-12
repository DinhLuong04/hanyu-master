import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ userId: "learner" }));
vi.mock("@/auth", () => ({ auth: async () => state.userId ? { user: { id: state.userId } } : null }));

import { POST } from "@/app/api/grammar/check/route";

function post(data: unknown) {
  return POST(new Request("http://localhost/api/grammar/check", { method: "POST", body: JSON.stringify(data) }));
}

describe("grammar exercise endpoint", () => {
  beforeEach(() => { state.userId = "learner"; });

  it("requires a signed-in learner", async () => {
    state.userId = "";
    expect((await post({ lessonId: "cau-hoi-ma", answer: "a" })).status).toBe(401);
  });

  it("checks only answers belonging to a known exercise", async () => {
    const correct = await post({ lessonId: "cau-hoi-ma", answer: "a" });
    expect(correct.status).toBe(200);
    expect(await correct.json()).toMatchObject({ correct: true });
    const incorrect = await post({ lessonId: "cau-hoi-ma", answer: "b" });
    expect(await incorrect.json()).toMatchObject({ correct: false });
    expect((await post({ lessonId: "cau-hoi-ma", answer: "unknown" })).status).toBe(400);
    expect((await post({ lessonId: "unknown", answer: "a" })).status).toBe(400);
  });
});

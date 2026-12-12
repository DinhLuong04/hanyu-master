import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ userId: "learner" }));
vi.mock("@/auth", () => ({ auth: async () => state.userId ? { user: { id: state.userId } } : null }));

import { POST } from "@/app/api/writing/check/route";

function post(data: unknown) {
  return POST(new Request("http://localhost/api/writing/check", { method: "POST", body: JSON.stringify(data) }));
}

describe("writing exercise endpoint", () => {
  beforeEach(() => { state.userId = "learner"; });

  it("requires an authenticated learner and validates input", async () => {
    state.userId = "";
    expect((await post({ exerciseId: "dich-giao-vien", answer: "我是老师" })).status).toBe(401);
    state.userId = "learner";
    expect((await post({ exerciseId: "unknown", answer: "我是老师" })).status).toBe(400);
    expect((await post({ exerciseId: "dich-giao-vien", answer: "" })).status).toBe(400);
    expect((await post({ exerciseId: "dich-giao-vien", answer: "字".repeat(201) })).status).toBe(400);
  });

  it("checks and explains the given sample, without leaking the answer on a wrong attempt", async () => {
    const wrong = await post({ exerciseId: "dich-sach-cua-toi", answer: "我是老师" });
    expect(wrong.headers.get("Cache-Control")).toBe("no-store");
    expect(await wrong.json()).toEqual({ correct: false });
    const correct = await post({ exerciseId: "dich-sach-cua-toi", answer: "这是 我的书！" });
    expect(await correct.json()).toMatchObject({ correct: true, example: "这是我的书" });
  });
});

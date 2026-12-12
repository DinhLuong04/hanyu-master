import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ userId: "learner", findFirst: vi.fn() }));
vi.mock("@/auth", () => ({ auth: async () => state.userId ? { user: { id: state.userId } } : null }));
vi.mock("@/lib/prisma", () => ({ prisma: { vocabulary: { findFirst: state.findFirst } } }));
import { POST } from "@/app/api/listening/check/route";

const post = (body: unknown) => POST(new Request("http://localhost/api/listening/check", { method: "POST", body: JSON.stringify(body) }));
const word = { simplified: "你好", pinyin: "nǐ hǎo", meaningVi: "xin chào" };

beforeEach(() => { state.userId = "learner"; state.findFirst.mockReset(); state.findFirst.mockResolvedValue(word); });

describe("listening answer check", () => {
  it("requires authentication and a nonempty answer", async () => {
    state.userId = "";
    expect((await post({ vocabularyId: "v", answer: "你好" })).status).toBe(401);
    state.userId = "learner";
    expect((await post({ vocabularyId: "v", answer: "  " })).status).toBe(400);
    expect(state.findFirst).not.toHaveBeenCalled();
  });

  it("checks published words on the server and only reveals meaning after a correct response", async () => {
    const incorrect = await post({ vocabularyId: "v", answer: "谢谢" });
    expect(await incorrect.json()).toEqual({ correct: false });
    expect(state.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "v", curriculum: { status: "PUBLISHED" } } }));
    const reveal = await post({ vocabularyId: "v", answer: "谢谢", showAnswer: true });
    expect(await reveal.json()).toEqual({ correct: false, revealed: true, word });
    const correct = await post({ vocabularyId: "v", answer: " 你 好！" });
    expect(await correct.json()).toEqual({ correct: true, word });
    expect(correct.headers.get("Cache-Control")).toBe("no-store");
  });

  it("rejects an unknown or unpublished word", async () => {
    state.findFirst.mockResolvedValue(null);
    expect((await post({ vocabularyId: "unknown", answer: "你好" })).status).toBe(404);
  });
});

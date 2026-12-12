import { expect, it, vi } from "vitest";
import { createTutorStream } from "./stream";

it("delivers text before generation completes and saves before sending done", async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  const save = vi.fn().mockResolvedValue(undefined);
  const stream = createTutorStream({ conversationId: "test", signal: new AbortController().signal, save, fail: vi.fn(), async *generate() { yield { type: "delta", text: "你好" }; await gate; yield { type: "completed", inputTokens: 5, outputTokens: 2 }; } });
  const reader = stream.getReader();
  const decode = (value: Uint8Array | undefined) => JSON.parse(new TextDecoder().decode(value));
  expect(decode((await reader.read()).value)).toEqual({ type: "start", conversationId: "test" });
  expect(decode((await reader.read()).value)).toEqual({ type: "delta", text: "你好" });
  expect(save).not.toHaveBeenCalled();
  release();
  expect(decode((await reader.read()).value)).toEqual({ type: "done" });
  expect(save).toHaveBeenCalledWith({ content: "你好", inputTokens: 5, outputTokens: 2 });
});

it("reports a failed provider without claiming completion", async () => {
  const fail = vi.fn().mockResolvedValue(undefined);
  const stream = createTutorStream({ conversationId: "test", signal: new AbortController().signal, save: vi.fn(), fail, async *generate() { yield { type: "delta", text: "partial" }; throw new Error("provider failed"); } });
  const reader = stream.getReader();
  const events = [];
  for (;;) { const part = await reader.read(); if (part.done) break; events.push(JSON.parse(new TextDecoder().decode(part.value))); }
  expect(events.map((event) => event.type)).toEqual(["start", "delta", "error"]);
  expect(fail).toHaveBeenCalledOnce();
});

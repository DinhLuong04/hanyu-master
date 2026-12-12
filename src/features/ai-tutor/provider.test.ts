import { afterEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { OpenAITutorProvider } from "./provider";

afterEach(() => vi.unstubAllGlobals());

it("streams text and usage from a completed provider response", async () => {
  const payload = 'data: {"type":"response.output_text.delta","delta":"你好"}\n\ndata: {"type":"response.completed","response":{"status":"completed","usage":{"input_tokens":42,"output_tokens":9}}}\n\ndata: [DONE]\n\n';
  const mockFetch = vi.fn().mockResolvedValue(new Response(payload, { status: 200 }));
  vi.stubGlobal("fetch", mockFetch);
  const provider = new OpenAITutorProvider("test-only-key", "test-model");
  const events = [];
  for await (const event of provider.stream([{ role: "user", content: "Chào" }], "Dạy tiếng Trung", new AbortController().signal)) events.push(event);
  expect(events).toEqual([{ type: "delta", text: "你好" }, { type: "completed", inputTokens: 42, outputTokens: 9 }]);
  const body = JSON.parse(mockFetch.mock.calls[0][1].body as string);
  expect(body).toMatchObject({ model: "test-model", stream: true, store: false, max_output_tokens: 512 });
});

it("rejects an incomplete provider stream", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('data: {"type":"response.output_text.delta","delta":"Hi"}\n\n', { status: 200 })));
  const provider = new OpenAITutorProvider("test-only-key", "test-model");
  await expect(async () => { for await (const event of provider.stream([], "test", new AbortController().signal)) void event; }).rejects.toThrow("before completion");
});

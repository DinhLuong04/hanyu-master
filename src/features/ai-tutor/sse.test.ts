import { expect, it } from "vitest";
import { readSseJson } from "./sse";

it("parses events split across byte boundaries without losing Chinese text", async () => {
  const bytes = new TextEncoder().encode('data: {"delta":"你好"}\r\n\r\ndata: {"type":"done"}\n\n');
  const stream = new ReadableStream<Uint8Array>({ start(controller) { for (const byte of bytes) controller.enqueue(new Uint8Array([byte])); controller.close(); } });
  const events = [];
  for await (const event of readSseJson(stream)) events.push(event);
  expect(events).toEqual([{ delta: "你好" }, { type: "done" }]);
});

it("rejects a truncated event rather than reporting a complete response", async () => {
  const stream = new ReadableStream<Uint8Array>({ start(controller) { controller.enqueue(new TextEncoder().encode('data: {"type":')); controller.close(); } });
  await expect(async () => { for await (const ignored of readSseJson(stream)) void ignored; }).rejects.toThrow("Incomplete");
});

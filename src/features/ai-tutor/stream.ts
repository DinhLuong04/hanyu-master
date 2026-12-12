import type { TutorEvent } from "./provider";

type Completed = { content: string; inputTokens: number | null; outputTokens: number | null };
type StreamOptions = {
  conversationId: string;
  signal: AbortSignal;
  generate: (signal: AbortSignal) => AsyncGenerator<TutorEvent>;
  save: (result: Completed) => Promise<void>;
  fail: () => Promise<void>;
};

export function createTutorStream(options: StreamOptions): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const aborter = new AbortController();
  const abort = () => aborter.abort();
  options.signal.addEventListener("abort", abort, { once: true });
  if (options.signal.aborted) abort();
  let cancelled = false;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: object) => {
        if (cancelled) return;
        try { controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`)); }
        catch { cancelled = true; abort(); }
      };
      // Do not return this promise from start: queued deltas must reach the reader immediately.
      void (async () => {
        let content = "";
        let usage: { inputTokens: number | null; outputTokens: number | null } | null = null;
        try {
          send({ type: "start", conversationId: options.conversationId });
          for await (const event of options.generate(aborter.signal)) {
            if (event.type === "delta") {
              content += event.text;
              if (content.length > 16_000) throw new Error("Response exceeded limit.");
              send(event);
            } else usage = { inputTokens: event.inputTokens, outputTokens: event.outputTokens };
          }
          if (!usage || !content.trim() || aborter.signal.aborted) throw new Error("No complete response.");
          await options.save({ content, ...usage });
          send({ type: "done" });
        } catch {
          await options.fail().catch(() => undefined);
          send({ type: "error", message: "Gia sư AI chưa thể trả lời. Vui lòng thử lại sau." });
        } finally {
          options.signal.removeEventListener("abort", abort);
          if (!cancelled) controller.close();
        }
      })();
    },
    cancel() { cancelled = true; abort(); },
  });
}

import "server-only";
import { readSseJson } from "./sse";

export type TutorMessage = { role: "user" | "assistant"; content: string };
export type TutorEvent = { type: "delta"; text: string } | { type: "completed"; inputTokens: number | null; outputTokens: number | null };
export interface TutorProvider {
  stream(messages: TutorMessage[], instructions: string, signal: AbortSignal): AsyncGenerator<TutorEvent>;
}

export class OpenAITutorProvider implements TutorProvider {
  constructor(private readonly apiKey: string, private readonly model: string) {}

  async *stream(messages: TutorMessage[], instructions: string, signal: AbortSignal): AsyncGenerator<TutorEvent> {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: this.model, instructions, input: messages, stream: true, store: false, max_output_tokens: 512 }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
    });
    if (!response.ok || !response.body) throw new Error("Provider request failed.");
    let finished = false;
    for await (const raw of readSseJson(response.body)) {
      if (!raw || typeof raw !== "object" || !("type" in raw)) continue;
      const event = raw as { type: string; delta?: unknown; response?: { status?: string; usage?: { input_tokens?: unknown; output_tokens?: unknown } } };
      if ((event.type === "response.output_text.delta" || event.type === "response.refusal.delta") && typeof event.delta === "string") yield { type: "delta", text: event.delta };
      if (event.type === "error" || event.type === "response.failed" || event.type === "response.incomplete") throw new Error("Provider response failed.");
      if (event.type === "response.completed") {
        if (event.response?.status !== "completed") throw new Error("Provider response was incomplete.");
        const usage = event.response.usage;
        const inputTokens = typeof usage?.input_tokens === "number" && Number.isSafeInteger(usage.input_tokens) && usage.input_tokens >= 0 ? usage.input_tokens : null;
        const outputTokens = typeof usage?.output_tokens === "number" && Number.isSafeInteger(usage.output_tokens) && usage.output_tokens >= 0 ? usage.output_tokens : null;
        finished = true;
        yield { type: "completed", inputTokens, outputTokens };
      }
    }
    if (!finished) throw new Error("Provider stream ended before completion.");
  }
}

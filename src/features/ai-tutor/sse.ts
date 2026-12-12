/** Parse SSE frames across arbitrary UTF-8 and line boundaries. */
export async function* readSseJson(body: ReadableStream<Uint8Array>): AsyncGenerator<unknown> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      let match: RegExpExecArray | null;
      while ((match = /\r?\n\r?\n/.exec(buffer))) {
        const frame = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        const payload = frame.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).replace(/^ /, "")).join("\n");
        if (payload && payload !== "[DONE]") yield JSON.parse(payload) as unknown;
      }
      if (done) {
        if (buffer.trim()) throw new Error("Incomplete event stream.");
        return;
      }
      if (buffer.length > 1_000_000) throw new Error("Event stream exceeded the buffer limit.");
    }
  } finally {
    reader.releaseLock();
  }
}

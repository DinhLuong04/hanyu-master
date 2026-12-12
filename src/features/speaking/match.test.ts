import { describe, expect, it } from "vitest";
import { matchesTranscript } from "./match";

describe("recognized-text comparison", () => {
  it("ignores spacing and punctuation around matching Chinese characters", () => {
    expect(matchesTranscript("你好", "你 好！")).toBe(true);
  });
  it("does not claim a match for different or empty recognized content", () => {
    expect(matchesTranscript("你好", "谢谢")).toBe(false);
    expect(matchesTranscript("你好", "。 ")).toBe(false);
    expect(matchesTranscript("", "")).toBe(false);
  });
});

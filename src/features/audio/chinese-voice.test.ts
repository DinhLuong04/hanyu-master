import { describe, expect, it } from "vitest";
import { chooseChineseVoice } from "./chinese-voice";

describe("chooseChineseVoice", () => {
  it("prefers a mainland Mandarin voice over unrelated or Taiwan voices", () => {
    const voices = [{ lang: "en-US" }, { lang: "zh-TW" }, { lang: "zh_CN" }];
    expect(chooseChineseVoice(voices)).toBe(voices[2]);
  });

  it("accepts generic Chinese or Taiwan Mandarin when no mainland voice exists", () => {
    expect(chooseChineseVoice([{ lang: "zh-TW" }])?.lang).toBe("zh-TW");
    expect(chooseChineseVoice([{ lang: "zh" }])?.lang).toBe("zh");
  });

  it("does not silently pick an unrelated or Cantonese voice", () => {
    expect(chooseChineseVoice([{ lang: "en-US" }, { lang: "zh-HK" }])).toBeUndefined();
  });
});

import { describe, expect, it } from "vitest";
import { checkGrammarAnswer, findGrammar } from "./grammar";

describe("sample grammar", () => {
  it("searches titles, Chinese and Vietnamese without exposing answers", () => {
    expect(findGrammar("学生")).toHaveLength(1);
    expect(findGrammar("giáo viên")).toHaveLength(1);
    expect(findGrammar("không tồn tại")).toHaveLength(0);
    expect(JSON.stringify(findGrammar(""))).not.toContain('"answer"');
    expect(JSON.stringify(findGrammar(""))).not.toContain('"explanation"');
  });

  it("checks known answers and rejects unknown lessons or options", () => {
    expect(checkGrammarAnswer("cau-hoi-ma", "a")?.correct).toBe(true);
    expect(checkGrammarAnswer("cau-hoi-ma", "b")?.correct).toBe(false);
    expect(checkGrammarAnswer("cau-hoi-ma", "invalid")).toBeNull();
    expect(checkGrammarAnswer("unknown", "a")).toBeNull();
  });
});

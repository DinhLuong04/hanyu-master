import { describe, expect, it } from "vitest";
import { getCumulativeVocabularyTarget } from "@/features/curriculum/targets";

describe("traditional HSK cumulative vocabulary targets", () => {
  it.each([
    ["HSK1", 150],
    ["HSK2", 300],
    ["HSK3", 600],
    ["HSK4", 1200],
  ] as const)("returns the requested target for %s", (level, target) => {
    expect(getCumulativeVocabularyTarget(level)).toBe(target);
  });
});

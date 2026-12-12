import { describe, expect, it } from "vitest";
import curriculum from "../../../prisma/sample-curriculum.json";

describe("sample curriculum", () => {
  it("has unique published words and lesson identifiers", () => {
    expect(new Set(curriculum.vocabulary.map((word) => word.simplified)).size).toBe(curriculum.vocabulary.length);
    expect(new Set(curriculum.lessons.map((lesson) => lesson.slug)).size).toBe(curriculum.lessons.length);
    expect(new Set(curriculum.lessons.map((lesson) => lesson.position)).size).toBe(curriculum.lessons.length);
  });

  it("provides an unambiguous answer for every lesson question", () => {
    for (const lesson of curriculum.lessons) {
      expect(lesson.steps.some((step) => step.type === "QUIZ")).toBe(true);
      for (const step of lesson.steps) {
        if (step.type !== "QUIZ") continue;
        expect(step.options).toBeDefined();
        expect(new Set(step.options).size).toBe(step.options!.length);
        expect(step.options).toContain(step.correctAnswer);
        expect(step.explanation).toBeTruthy();
      }
    }
  });
});

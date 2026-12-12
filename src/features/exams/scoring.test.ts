import { describe, expect, it } from "vitest";
import { scoreExam } from "./scoring";

describe("sample exam scoring", () => {
  const questions = [{ id: "one", correctAnswer: "A" }, { id: "two", correctAnswer: "B" }, { id: "three", correctAnswer: "C" }];
  it("treats unanswered and incorrect questions as zero", () => {
    expect(scoreExam(questions, [{ questionId: "one", value: "A" }, { questionId: "two", value: "X" }])).toBe(33);
  });
  it("returns 100 for all correct and zero for an empty exam", () => {
    expect(scoreExam(questions, questions.map((q) => ({ questionId: q.id, value: q.correctAnswer })))).toBe(100);
    expect(scoreExam([], [])).toBe(0);
  });
});

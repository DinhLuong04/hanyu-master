import { describe, expect, it } from "vitest";
import { checkWriting, normalizeWriting, publicWritingExercises } from "./exercises";

describe("sample writing exercises", () => {
  it("does not send answers to the page and accepts spacing or punctuation", () => {
    expect(JSON.stringify(publicWritingExercises())).not.toContain("我是学生");
    expect(normalizeWriting(" 我 是 学生。 ")).toBe("我是学生");
    expect(checkWriting("sap-xep-hoc-sinh", " 我 是 学生。 ", false)).toMatchObject({ correct: true, pinyin: "Wǒ shì xuésheng." });
  });

  it("offers a model answer only after the learner requests it", () => {
    const wrong = checkWriting("dich-giao-vien", "你是老师", false);
    expect(wrong).toEqual({ correct: false });
    expect(checkWriting("dich-giao-vien", "你是老师", true)).toMatchObject({ correct: false, revealed: true, example: "我是老师" });
    expect(checkWriting("unknown", "我是老师", false)).toBeNull();
    expect(checkWriting("dich-giao-vien", "。", false)).toBeNull();
  });
});

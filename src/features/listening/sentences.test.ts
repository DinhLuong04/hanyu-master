import { describe, expect, it } from "vitest";
import { checkListeningSentence, listeningSentences } from "./sentences";

describe("sample sentence listening", () => {
  it("compares Chinese text without requiring punctuation or spacing", () => {
    expect(checkListeningSentence("hello-teacher", "老师 你好", false)).toMatchObject({ correct: true, sentence: { meaning: "Chào thầy/cô!" } });
    expect(checkListeningSentence("student", "我不是学生", false)).toEqual({ correct: false, revealed: false });
  });
  it("reveals the answer only on request and rejects unknown identifiers", () => {
    expect(checkListeningSentence("student", "错误", true)).toMatchObject({ correct: false, revealed: true, sentence: { text: "我是学生。" } });
    expect(checkListeningSentence("unknown", "错误", true)).toBeNull();
    expect(listeningSentences()).toHaveLength(3);
  });
});

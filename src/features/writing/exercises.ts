import "server-only";

const exercises = [
  {
    id: "sap-xep-hoc-sinh", kind: "ordering", title: "Sắp xếp câu", prompt: "Tôi là học sinh.",
    pieces: ["学生", "我", "是"], answer: "我是学生", pinyin: "Wǒ shì xuésheng.",
    explanation: "我 là tôi, 是 là ‘là’, 学生 là học sinh. Cấu trúc: chủ ngữ + 是 + danh từ.",
  },
  {
    id: "dich-giao-vien", kind: "translation", title: "Viết câu tiếng Trung", prompt: "Tôi là giáo viên.",
    pieces: [], answer: "我是老师", pinyin: "Wǒ shì lǎoshī.",
    explanation: "我 là tôi; 是 nối chủ ngữ với danh từ 老师 (giáo viên).",
  },
  {
    id: "dich-sach-cua-toi", kind: "translation", title: "Viết câu tiếng Trung", prompt: "Đây là sách của tôi.",
    pieces: [], answer: "这是我的书", pinyin: "Zhè shì wǒ de shū.",
    explanation: "这 là đây; 我的书 là sách của tôi. 的 nối người sở hữu với vật được sở hữu.",
  },
] as const;

export function publicWritingExercises() {
  return exercises.map(({ id, kind, title, prompt, pieces }) => ({ id, kind, title, prompt, pieces }));
}

// Whitespace and punctuation do not affect matching; this is not a general translation evaluator.
export function normalizeWriting(value: string) {
  return value.normalize("NFKC").replace(/[\p{White_Space}\p{P}]/gu, "");
}

export function checkWriting(id: string, answer: string, reveal: boolean) {
  const exercise = exercises.find((item) => item.id === id);
  if (!exercise) return null;
  const normalized = normalizeWriting(answer);
  if (!normalized) return null;
  const correct = normalized === exercise.answer;
  return {
    correct,
    ...(correct || reveal ? { example: exercise.answer, pinyin: exercise.pinyin, explanation: exercise.explanation } : {}),
    ...(reveal && !correct ? { revealed: true } : {}),
  };
}

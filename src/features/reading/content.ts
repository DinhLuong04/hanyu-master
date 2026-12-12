import "server-only";

// Original sample content; correct answers never cross the server/client boundary.
const passages = {
  "chao-hoi": {
    slug: "chao-hoi",
    title: "Một cuộc gặp ngắn",
    level: "HSK 1",
    lines: [
      { speaker: "小明", word: "你好", punctuation: "！" },
      { speaker: "小红", word: "你好", punctuation: "！" },
      { speaker: "小明", word: "谢谢", punctuation: "！" },
      { speaker: "小红", word: "再见", punctuation: "！" },
    ],
    pinyin: "Xiǎo Míng: Nǐ hǎo! Xiǎo Hóng: Nǐ hǎo! Xiǎo Míng: Xièxie! Xiǎo Hóng: Zàijiàn!",
    translation: "Tiểu Minh: Xin chào! Tiểu Hồng: Xin chào! Tiểu Minh: Cảm ơn! Tiểu Hồng: Tạm biệt!",
    question: "Tiểu Minh dùng cụm từ nào để chào Tiểu Hồng?",
    options: ["你好", "谢谢", "再见"],
    correctAnswer: "你好",
  },
} as const;

export type PassageSlug = keyof typeof passages;
export function getPassage(slug: string) {
  return Object.hasOwn(passages, slug) ? passages[slug as PassageSlug] : null;
}

export function publicPassage(slug: string) {
  const passage = getPassage(slug);
  if (!passage) return null;
  return { slug: passage.slug, title: passage.title, level: passage.level, lines: passage.lines, pinyin: passage.pinyin, translation: passage.translation, question: passage.question, options: passage.options };
}

import "server-only";
import { matchesTranscript } from "@/features/speaking/match";

// Original short examples for self-study, not official examination recordings.
const sentences = [
  { id: "hello-teacher", text: "老师，你好！", pinyin: "Lǎoshī, nǐ hǎo!", meaning: "Chào thầy/cô!" },
  { id: "student", text: "我是学生。", pinyin: "Wǒ shì xuésheng.", meaning: "Tôi là học sinh." },
  { id: "thanks-teacher", text: "谢谢老师。", pinyin: "Xièxie lǎoshī.", meaning: "Cảm ơn thầy/cô." },
] as const;

export function listeningSentences() {
  return sentences.map(({ id, text }) => ({ id, text }));
}

export function checkListeningSentence(id: string, answer: string, reveal: boolean) {
  const sentence = sentences.find((item) => item.id === id);
  if (!sentence) return null;
  const correct = matchesTranscript(sentence.text, answer);
  return correct || reveal
    ? { correct, revealed: !correct && reveal, sentence: { text: sentence.text, pinyin: sentence.pinyin, meaning: sentence.meaning } }
    : { correct: false, revealed: false };
}

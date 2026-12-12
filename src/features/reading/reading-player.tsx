"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { SpeakChinese } from "@/features/audio/speak-chinese";
import { VocabularyActions } from "@/features/vocabulary/vocabulary-actions";
import { Button } from "@/components/ui/button";
import styles from "./reading.module.css";

type Passage = { slug: string; title: string; lines: readonly { speaker: string; word: string; punctuation: string }[]; pinyin: string; translation: string; question: string; options: readonly string[] };
type Word = { id: string; simplified: string; pinyin: string; meaningVi: string; favorite: boolean; inReview: boolean };

export function ReadingPlayer({ passage, words, completed, attempts }: { passage: Passage; words: Word[]; completed: boolean; attempts: number }) {
  const router = useRouter();
  const [showPinyin, setShowPinyin] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const selected = words.find((word) => word.simplified === selectedWord);
  const speech = passage.lines.map((line) => `${line.speaker}：${line.word}${line.punctuation}`).join(" ");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer || pending) return;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/reading/${encodeURIComponent(passage.slug)}/answer`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer }) });
      const result = await response.json();
      setMessage(response.ok && typeof result.message === "string" ? result.message : "Chưa thể lưu câu trả lời. Hãy thử lại.");
      if (response.ok) router.refresh();
    } catch { setMessage("Chưa thể kết nối. Hãy thử lại."); }
    finally { setPending(false); }
  }

  return <div className={styles.layout}>
    <section className={styles.panel} aria-label="Nội dung bài đọc">
      <p className={styles.hint}>Chọn các cụm từ được gạch chân để xem nghĩa và lưu ôn tập.</p>
      <div className={styles.passage} lang="zh-Hans">{passage.lines.map((line, index) => <p key={`${line.speaker}-${index}`}><span>{line.speaker}：</span>{words.some((word) => word.simplified === line.word) ? <button className={styles.word} type="button" aria-label={`Xem nghĩa ${line.word}`} onClick={() => setSelectedWord(line.word)}>{line.word}</button> : line.word}{line.punctuation}</p>)}</div>
      {selected && <div className={styles.definition}><strong lang="zh-Hans">{selected.simplified}</strong><p>{selected.pinyin} · {selected.meaningVi}</p><VocabularyActions key={`${selected.id}-${selected.favorite}-${selected.inReview}`} id={selected.id} favorite={selected.favorite} inReview={selected.inReview} /></div>}
      {!words.length && <p>Chưa có từ vựng mẫu để tra. Hãy nạp dữ liệu mẫu.</p>}
      <div className={styles.toggles}><Button type="button" variant="outline" aria-pressed={showPinyin} onClick={() => setShowPinyin(!showPinyin)}>{showPinyin ? "Ẩn Pinyin" : "Hiện Pinyin"}</Button><Button type="button" variant="outline" aria-pressed={showTranslation} onClick={() => setShowTranslation(!showTranslation)}>{showTranslation ? "Ẩn bản dịch" : "Hiện bản dịch"}</Button></div>
      {showPinyin && <p><strong>Pinyin:</strong> {passage.pinyin}</p>}
      {showTranslation && <p><strong>Bản dịch:</strong> {passage.translation}</p>}
      <SpeakChinese text={speech} />
    </section>
    <section className={styles.panel} aria-label="Câu hỏi đọc hiểu">
      <h2>Câu hỏi đọc hiểu</h2>
      <p>{completed ? "Đã hoàn thành" : "Chưa hoàn thành"} · {attempts} lần trả lời</p>
      <form onSubmit={submit}><fieldset className="lesson-options"><legend>{passage.question}</legend>{passage.options.map((option) => <label key={option}><input type="radio" name="reading-answer" value={option} checked={answer === option} onChange={() => setAnswer(option)} required /><span lang="zh-Hans">{option}</span></label>)}</fieldset><Button type="submit" disabled={!answer || pending}>{pending ? "Đang kiểm tra…" : "Kiểm tra"}</Button><p role="status" aria-live="polite">{message}</p></form>
    </section>
  </div>;
}

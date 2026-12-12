"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import styles from "./writing.module.css";

type Exercise = { id: string; kind: "ordering" | "translation"; title: string; prompt: string; pieces: readonly string[] };
type Result = { correct?: boolean; revealed?: boolean; example?: string; pinyin?: string; explanation?: string; message?: string };

export function WritingPractice({ exercises }: { exercises: Exercise[] }) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [wrongAnswer, setWrongAnswer] = useState("");
  const [pending, setPending] = useState(false);
  const exercise = exercises[index];
  const answer = exercise.kind === "ordering" ? chosen.map((piece) => exercise.pieces[piece]).join("") : text;

  function reset(next: number) {
    setIndex(next); setText(""); setChosen([]); setResult(null); setWrongAnswer("");
  }
  async function check(value: string, reveal = false) {
    if (!value.trim() || pending) return;
    setPending(true); setResult(null);
    try {
      const response = await fetch("/api/writing/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exerciseId: exercise.id, answer: value, reveal }) });
      const data: Result = await response.json();
      if (!response.ok) setResult({ message: data.message ?? "Chưa thể kiểm tra câu trả lời." });
      else { if (data.correct === false && !data.revealed) setWrongAnswer(value); setResult(data); }
    } catch { setResult({ message: "Chưa thể kết nối. Hãy thử lại." }); }
    finally { setPending(false); }
  }

  const locked = pending || Boolean(result?.revealed);
  return <section className={styles.panel} aria-labelledby="writing-title">
    <p className="lesson-meta">Bài {index + 1} / {exercises.length} · HSK 1</p><h2 id="writing-title">{exercise.title}</h2>
    <p>Dịch câu: <strong>{exercise.prompt}</strong></p>
    {exercise.kind === "ordering" ? <div>
      <p>Chọn từng phần theo thứ tự đúng; chọn lại một phần đã chọn để bỏ phần đó.</p>
      <div className={styles.pieces} aria-label="Các phần của câu">{exercise.pieces.map((piece, position) => <Button key={`${piece}-${position}`} type="button" variant="outline" disabled={locked || chosen.includes(position)} onClick={() => { setChosen([...chosen, position]); setResult(null); }}><span lang="zh-Hans">{piece}</span></Button>)}</div>
      <p>Câu của bạn:</p><div className={styles.pieces} aria-label="Câu đã sắp xếp">{chosen.length ? chosen.map((position) => <Button key={position} type="button" variant="outline" disabled={locked} aria-label={`Bỏ ${exercise.pieces[position]}`} onClick={() => { setChosen(chosen.filter((item) => item !== position)); setResult(null); }}><span lang="zh-Hans">{exercise.pieces[position]}</span></Button>) : <span>Chưa chọn phần nào.</span>}</div>
    </div> : <div className="form-field"><label htmlFor="writing-answer">Câu tiếng Trung của bạn</label><input id="writing-answer" lang="zh-Hans" value={text} maxLength={200} disabled={locked} onChange={(event) => { setText(event.target.value); setResult(null); }} /></div>}
    <div className="word-actions"><Button type="button" disabled={locked || !answer.trim() || (exercise.kind === "ordering" && chosen.length !== exercise.pieces.length)} onClick={() => void check(answer)}>{pending ? "Đang kiểm tra…" : "Kiểm tra"}</Button>{wrongAnswer && !result?.correct && !result?.revealed && <Button type="button" variant="outline" disabled={pending} onClick={() => void check(wrongAnswer, true)}>Xem câu mẫu</Button>}{result?.revealed && <Button type="button" variant="outline" disabled={pending} onClick={() => reset(index)}>Luyện lại</Button>}{index + 1 < exercises.length && <Button type="button" variant="outline" disabled={pending} onClick={() => reset(index + 1)}>Bài tiếp theo</Button>}{index > 0 && <Button type="button" variant="outline" disabled={pending} onClick={() => reset(index - 1)}>Bài trước</Button>}</div>
    <div role="status" aria-live="polite">{result?.message ? <p>{result.message}</p> : result?.correct === false && !result.revealed ? <p>Chưa khớp câu mẫu. Hãy thử lại; cách diễn đạt khác có thể vẫn đúng.</p> : result?.example ? <div><p>{result.correct ? "Chính xác!" : "Câu mẫu (lượt này không tính đúng):"} <strong lang="zh-Hans">{result.example}</strong></p><p>{result.pinyin}</p><p>{result.explanation}</p></div> : null}</div>
  </section>;
}

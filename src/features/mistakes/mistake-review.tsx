"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type Item = { id: string; question: string; options: string[]; lesson: string };
type Result = { correct: boolean; explanation?: string | null; message?: string };

export function MistakeReview({ items }: { items: Item[] }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const item = items[index];
  if (!item) return <div className="dashboard-empty"><h2>Đã ôn xong các câu trong lượt này!</h2><p>Trạng thái đã sửa được lưu trong sổ tay.</p><Link href="/app/mistakes" className="lesson-link">Về sổ tay lỗi sai →</Link></div>;

  async function submit() {
    if (!answer || pending || result?.correct) return;
    setPending(true); setMessage(""); setResult(null);
    try {
      const response = await fetch(`/api/mistakes/${encodeURIComponent(item.id)}/review`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer }) });
      const data = await response.json();
      if (!response.ok) { setMessage(data.message ?? "Chưa thể lưu câu trả lời. Hãy thử lại."); return; }
      setResult(data);
    } catch { setMessage("Chưa thể kết nối. Hãy thử lại."); }
    finally { setPending(false); }
  }

  return <section className="lesson-player" aria-label="Ôn câu trả lời sai">
    <p>Câu {index + 1} / {items.length} · {item.lesson}</p>
    <form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
      <fieldset className="lesson-options" disabled={pending || Boolean(result?.correct)}><legend>{item.question}</legend>{item.options.map((option) => <label key={option}><input type="radio" name="mistake-answer" value={option} checked={answer === option} onChange={() => { setAnswer(option); setResult(null); setMessage(""); }} required /><span>{option}</span></label>)}</fieldset>
      <div className="word-actions">{!result?.correct ? <Button type="submit" disabled={!answer || pending}>{pending ? "Đang kiểm tra…" : "Kiểm tra"}</Button> : <Button type="button" onClick={() => { setIndex(index + 1); setAnswer(""); setResult(null); setMessage(""); }}>Câu tiếp theo</Button>}</div>
      <p role="status" aria-live="polite">{message || (result?.correct ? `Chính xác! Đã đánh dấu câu này đã sửa.${result.explanation ? ` ${result.explanation}` : ""}` : result ? "Chưa đúng. Hãy thử lại nhé." : "")}</p>
    </form>
  </section>;
}

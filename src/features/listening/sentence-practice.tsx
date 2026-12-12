"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SpeakChinese } from "@/features/audio/speak-chinese";

type Result = { correct?: boolean; revealed?: boolean; sentence?: { text: string; pinyin: string; meaning: string }; message?: string };

export function SentencePractice({ sentences }: { sentences: { id: string; text: string }[] }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState(false);
  const current = sentences[index];

  function select(next: number) { setIndex(next); setAnswer(""); setWrong(""); setResult(null); }
  async function check(value: string, reveal = false) {
    if (!value.trim() || pending) return;
    setPending(true);
    setResult(null);
    try {
      const response = await fetch("/api/listening/sentence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: current.id, answer: value, reveal }) });
      const data: Result = await response.json();
      if (response.ok && data.correct === false && !data.revealed) setWrong(value);
      setResult(response.ok ? data : { message: data.message ?? "Chưa thể kiểm tra. Hãy thử lại." });
    } catch { setResult({ message: "Chưa thể kết nối. Hãy thử lại." }); }
    finally { setPending(false); }
  }

  return <section className="lesson-player" aria-labelledby="sentence-listening-title">
    <h2 id="sentence-listening-title">Nghe và viết lại câu</h2>
    <p>Ba câu HSK 1 mẫu. Không bắt buộc nhập dấu câu; kết quả chưa được lưu.</p>
    <label htmlFor="listening-sentence">Chọn câu để luyện</label>
    <select id="listening-sentence" className="speaking-select" value={index} disabled={pending} onChange={(event) => select(Number(event.target.value))}>
      {sentences.map((sentence, number) => <option key={sentence.id} value={number}>Câu {number + 1}</option>)}
    </select>
    <SpeakChinese text={current.text} />
    <form onSubmit={(event) => { event.preventDefault(); void check(answer); }}>
      <div className="form-field"><label htmlFor="listening-sentence-answer">Viết câu bạn nghe được</label><input id="listening-sentence-answer" lang="zh-Hans" value={answer} onChange={(event) => { setAnswer(event.target.value); setResult(null); }} maxLength={200} disabled={pending || Boolean(result?.revealed)} required /></div>
      <div className="word-actions"><Button type="submit" disabled={pending || Boolean(result?.revealed)}>{pending ? "Đang kiểm tra…" : "Kiểm tra câu"}</Button>{wrong && !result?.correct && !result?.revealed && <Button type="button" variant="outline" disabled={pending} onClick={() => void check(wrong, true)}>Xem câu mẫu</Button>}{result?.revealed && <Button type="button" variant="outline" onClick={() => select(index)}>Luyện lại câu này</Button>}{index + 1 < sentences.length && <Button type="button" variant="outline" disabled={pending} onClick={() => select(index + 1)}>Câu tiếp theo</Button>}</div>
    </form>
    <div role="status" aria-live="polite">{result?.message ? <p>{result.message}</p> : result?.sentence ? <p>{result.revealed ? "Câu mẫu (lượt này không tính đúng):" : "Chính xác!"} <strong lang="zh-Hans">{result.sentence.text}</strong> · {result.sentence.pinyin} · {result.sentence.meaning}</p> : result?.correct === false ? <p>Chưa đúng. Hãy nghe lại hoặc xem câu mẫu.</p> : null}</div>
  </section>;
}

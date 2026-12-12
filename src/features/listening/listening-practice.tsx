"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SpeakChinese } from "@/features/audio/speak-chinese";

type Word = { id: string; simplified: string };
type CheckResult = { correct?: boolean; revealed?: boolean; word?: { simplified: string; pinyin: string; meaningVi: string }; message?: string };

export function ListeningPractice({ words }: { words: Word[] }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [lastWrongAnswer, setLastWrongAnswer] = useState("");
  const [pending, setPending] = useState(false);
  const word = words[index];

  function selectWord(next: number) {
    setIndex(next);
    setAnswer("");
    setResult(null);
    setLastWrongAnswer("");
  }

  async function check(value: string, showAnswer = false) {
    if (!value.trim()) { setResult({ message: "Hãy nhập chữ Hán bạn nghe được." }); return; }
    setPending(true);
    setResult(null);
    try {
      const response = await fetch("/api/listening/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vocabularyId: word.id, answer: value, showAnswer }) });
      const data: CheckResult = await response.json();
      if (response.ok && data.correct === false && !data.revealed) setLastWrongAnswer(value);
      setResult(response.ok ? data : { message: data.message ?? "Chưa thể kiểm tra câu trả lời." });
    } catch { setResult({ message: "Chưa thể kết nối. Hãy thử lại." }); }
    finally { setPending(false); }
  }

  return <section className="lesson-player">
    <label htmlFor="listening-word">Chọn từ để luyện</label>
    <select id="listening-word" className="speaking-select" value={index} disabled={pending} onChange={(event) => selectWord(Number(event.target.value))}>
      {words.map((item, itemIndex) => <option key={item.id} value={itemIndex}>Từ {itemIndex + 1}</option>)}
    </select>
    <p>Nghe bao nhiêu lần tùy ý trước khi trả lời.</p>
    <SpeakChinese text={word.simplified} />
    <form onSubmit={(event) => { event.preventDefault(); void check(answer); }}>
      <div className="form-field"><label htmlFor="listening-answer">Chữ Hán bạn nghe được</label><input id="listening-answer" lang="zh-Hans" value={answer} onChange={(event) => { setAnswer(event.target.value); setResult(null); }} maxLength={200} disabled={pending || Boolean(result?.revealed)} required /></div>
      <div className="word-actions"><Button type="submit" disabled={pending || Boolean(result?.revealed)}>{pending ? "Đang kiểm tra…" : "Kiểm tra"}</Button>{lastWrongAnswer && !result?.revealed && !result?.correct && <Button type="button" variant="outline" disabled={pending} onClick={() => void check(lastWrongAnswer, true)}>Xem đáp án</Button>}{result?.revealed && <Button type="button" variant="outline" disabled={pending} onClick={() => selectWord(index)}>Luyện lại từ này</Button>}{index + 1 < words.length && <Button type="button" variant="outline" disabled={pending} onClick={() => selectWord(index + 1)}>Từ tiếp theo</Button>}</div>
    </form>
    <div role="status" aria-live="polite">{result?.message ? <p>{result.message}</p> : result?.revealed && result.word ? <p>Đáp án: <strong lang="zh-Hans">{result.word.simplified}</strong> · {result.word.pinyin} · {result.word.meaningVi}. Lượt này không tính đúng.</p> : result?.correct === false ? <p>Chưa đúng. Hãy nghe và thử lại nhé.</p> : result?.correct && result.word ? <p>Chính xác! <strong lang="zh-Hans">{result.word.simplified}</strong> · {result.word.pinyin} · {result.word.meaningVi}</p> : null}</div>
  </section>;
}

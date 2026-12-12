"use client";

import { useId, useState } from "react";
import styles from "./grammar.module.css";

type Props = { lessonId: string; question: string; choices: readonly { readonly id: string; readonly text: string }[] };

export function GrammarQuiz({ lessonId, question, choices }: Props) {
  const group = useId();
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer || pending) return;
    setPending(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/grammar/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId, answer }) });
      if (!response.ok) throw new Error();
      setResult(await response.json());
    } catch {
      setError("Chưa kiểm tra được câu trả lời. Hãy thử lại.");
    } finally {
      setPending(false);
    }
  }

  return <form className={styles.quiz} onSubmit={submit}>
    <fieldset disabled={pending}>
      <legend>{question}</legend>
      {choices.map((choice) => <label className={styles.choice} key={choice.id}><input type="radio" name={group} value={choice.id} checked={answer === choice.id} onChange={() => { setAnswer(choice.id); setResult(null); setError(""); }} /><span lang="zh-Hans">{choice.text}</span></label>)}
    </fieldset>
    <button type="submit" disabled={!answer || pending}>{pending ? "Đang kiểm tra…" : "Kiểm tra"}</button>
    {result && <p className={styles.feedback} role="status"><strong>{result.correct ? "Chính xác!" : "Chưa đúng, hãy thử lại."}</strong> {result.explanation}</p>}
    {error && <p role="alert">{error}</p>}
  </form>;
}

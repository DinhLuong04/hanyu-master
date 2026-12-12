"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Question = { id: string; prompt: string; options: string[] };

export function ExamPlayer({ id, title, deadline, serverNow, questions, initialAnswers }: { id: string; title: string; deadline: string; serverNow: string; questions: Question[]; initialAnswers: Record<string, string> }) {
  const router = useRouter();
  const [answers, setAnswers] = useState(initialAnswers);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [remaining, setRemaining] = useState(Math.max(0, Date.parse(deadline) - Date.parse(serverNow)));

  useEffect(() => {
    const remainingAtStart = Math.max(0, Date.parse(deadline) - Date.parse(serverNow));
    const started = Date.now();
    let stopped = false;
    let submitting = false;
    async function tick() {
      const left = Math.max(0, remainingAtStart - (Date.now() - started));
      setRemaining(left);
      if (left > 0 || submitting || stopped) return;
      submitting = true;
      try {
        const response = await fetch(`/api/exam-attempts/${encodeURIComponent(id)}/submit`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ automatic: true }) });
        if (response.ok) { router.refresh(); return; }
        if (response.status !== 409) setMessage("Chưa thể nộp bài tự động. Hệ thống sẽ thử lại.");
      } catch { setMessage("Mất kết nối. Hệ thống sẽ thử nộp bài khi kết nối trở lại."); }
      finally { submitting = false; }
    }
    const timer = window.setInterval(tick, 1000);
    void tick();
    return () => { stopped = true; window.clearInterval(timer); };
  }, [deadline, serverNow, id, router]);

  async function save(questionId: string, value: string) {
    const old = answers[questionId];
    setAnswers((current) => ({ ...current, [questionId]: value }));
    setPending(true);
    setMessage("Đang lưu câu trả lời…");
    try {
      const response = await fetch(`/api/exam-attempts/${encodeURIComponent(id)}/answer`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId, value }) });
      if (!response.ok) {
        const result: { message?: string; completed?: boolean } = await response.json();
        setAnswers((current) => { const next = { ...current }; if (old === undefined) delete next[questionId]; else next[questionId] = old; return next; });
        setMessage(result.message ?? "Chưa lưu được câu trả lời.");
        if (result.completed) router.refresh();
        return;
      }
      setMessage("Đã lưu câu trả lời.");
    } catch {
      setAnswers((current) => { const next = { ...current }; if (old === undefined) delete next[questionId]; else next[questionId] = old; return next; });
      setMessage("Mất kết nối, câu trả lời chưa được lưu. Hãy thử lại.");
    } finally { setPending(false); }
  }

  async function submit() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/exam-attempts/${encodeURIComponent(id)}/submit`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ automatic: false }) });
      if (response.ok) router.refresh();
      else setMessage("Chưa thể nộp bài. Hãy thử lại.");
    } catch { setMessage("Mất kết nối. Hãy thử nộp lại."); }
    finally { setPending(false); }
  }

  const seconds = Math.ceil(remaining / 1000);
  return <><div className="app-topbar"><div><p className="app-breadcrumb">Kiểm tra / Đề mẫu</p><h1>{title}</h1></div><strong aria-label="Thời gian còn lại">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</strong></div><p className="exam-note">Đề luyện tập, không phải đề HSK chính thức. Câu trả lời được lưu sau mỗi lựa chọn.</p><div className="lesson-list">{questions.map((question, index) => <fieldset className="onboarding-section" key={question.id} disabled={pending || remaining <= 0}><legend>Câu {index + 1}</legend><p>{question.prompt}</p><div className="lesson-options">{question.options.map((option) => <label key={option}><input type="radio" name={question.id} value={option} checked={answers[question.id] === option} onChange={() => save(question.id, option)} /><span>{option}</span></label>)}</div></fieldset>)}</div><p className="form-message" role="status" aria-live="polite">{message}</p><Button type="button" disabled={pending || remaining <= 0} onClick={submit}>Nộp bài</Button></>;
}

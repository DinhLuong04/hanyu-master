"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpeakChinese } from "@/features/audio/speak-chinese";

type Step = { position: number; type: "INTRODUCTION" | "VOCABULARY" | "QUIZ"; title: string; content: string; pinyin: string | null; translation: string | null; options: string[] };

export function LessonPlayer({ slug, title, steps, currentStep, completed }: { slug: string; title: string; steps: Step[]; currentStep: number; completed: boolean }) {
  const router = useRouter();
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const step = steps[currentStep];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/lessons/${encodeURIComponent(slug)}/progress`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: currentStep, ...(answer ? { answer } : {}) }),
      });
      const result: { correct?: boolean; message?: string } = await response.json();
      if (!response.ok || result.correct === false) { setMessage(result.message ?? "Chưa thể lưu tiến độ. Hãy thử lại."); return; }
      router.refresh();
    } catch { setMessage("Chưa thể kết nối. Tiến độ của bước này chưa được xác nhận."); }
    finally { setPending(false); }
  }

  if (completed) return <section className="lesson-player lesson-complete"><CheckCircle2 size={38} aria-hidden="true" /><p className="eyebrow">BÀI HỌC MẪU</p><h1>Bạn đã hoàn thành!</h1><p>Tiến độ bài học đã được lưu vào tài khoản của bạn.</p><Button asChild><Link href="/app/roadmap">Trở về lộ trình</Link></Button></section>;
  if (!step) return <div className="dashboard-empty" role="alert"><h2>Không thể tải bước học</h2><p>Tiến độ không khớp với nội dung hiện tại. Hãy trở về lộ trình.</p><Link href="/app/roadmap">Trở về lộ trình</Link></div>;

  return <section className="lesson-player">
    <Link href="/app/roadmap" className="lesson-back"><ArrowLeft size={17} aria-hidden="true" /> Lộ trình</Link>
    <p className="lesson-meta">BÀI HỌC MẪU · {title}</p>
    <div className="lesson-progress-label"><span>Bước {currentStep + 1} / {steps.length}</span><span>{Math.round((currentStep / steps.length) * 100)}%</span></div>
    <progress className="lesson-progress" max={steps.length} value={currentStep} aria-label="Tiến độ bài học" />
    <form onSubmit={submit}>
      <h1>{step.title}</h1>
      <p className={step.type === "VOCABULARY" ? "lesson-hanzi" : "lesson-content"}>{step.content}</p>
      {step.pinyin && <p className="lesson-pinyin">{step.pinyin}</p>}
      {step.translation && <p className="lesson-translation">{step.translation}</p>}
      {step.type === "VOCABULARY" && <SpeakChinese key={step.position} text={step.content} />}
      {step.type === "QUIZ" && <fieldset className="lesson-options"><legend>Chọn một đáp án</legend>{step.options.map((option) => <label key={option}><input type="radio" name="answer" value={option} checked={answer === option} onChange={() => setAnswer(option)} required /><span>{option}</span></label>)}</fieldset>}
      <p role="status" aria-live="polite" className="form-message">{message}</p>
      <Button type="submit" disabled={pending}>{pending ? "Đang lưu…" : step.type === "QUIZ" ? "Kiểm tra" : "Tiếp tục"}<ArrowRight size={17} aria-hidden="true" /></Button>
    </form>
  </section>;
}

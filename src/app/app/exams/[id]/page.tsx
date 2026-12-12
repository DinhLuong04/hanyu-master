import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { ExamPlayer } from "@/features/exams/exam-player";
import { prisma } from "@/lib/prisma";

export default function ExamAttemptPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p role="status">Đang tải bài kiểm tra…</p>}><ExamAttemptContent params={params} /></Suspense>;
}

async function ExamAttemptContent({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return null;
  const { id } = await params;
  const attempt = await prisma.examAttempt.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true, status: true, deadlineAt: true, score: true, answers: { select: { questionId: true, value: true } }, exam: { select: { title: true, questions: { orderBy: { position: "asc" }, select: { id: true, prompt: true, options: true } } } } },
  });
  if (!attempt) notFound();
  if (attempt.status === "COMPLETED") {
    const questions = await prisma.examQuestion.findMany({ where: { exam: { attempts: { some: { id, userId: session.user.id, status: "COMPLETED" } } } }, orderBy: { position: "asc" }, select: { id: true, prompt: true, correctAnswer: true, explanation: true } });
    const answers = new Map(attempt.answers.map((answer) => [answer.questionId, answer.value]));
    return <><div className="app-topbar"><div><p className="app-breadcrumb">Kiểm tra / Kết quả</p><h1>Kết quả bài kiểm tra mẫu</h1></div></div><section className="dashboard-welcome"><p className="eyebrow">KHÔNG PHẢI ĐỀ THI HSK CHÍNH THỨC</p><h2>{attempt.score}/100</h2><p>Điểm bằng tỷ lệ câu trả lời đúng trong đề mẫu.</p></section><div className="lesson-list exam-results">{questions.map((question, index) => <article className="mistake-card" key={question.id}><p className="lesson-meta">CÂU {index + 1}</p><h3>{question.prompt}</h3><p>Câu trả lời: <strong>{answers.get(question.id) ?? "Chưa trả lời"}</strong></p><p>Đáp án: <strong>{question.correctAnswer}</strong></p><p>{question.explanation}</p></article>)}</div><Link className="lesson-link" href="/app/exams">← Quay lại bài kiểm tra</Link></>;
  }
  return <ExamPlayer id={attempt.id} title={attempt.exam.title} deadline={attempt.deadlineAt.toISOString()} serverNow={new Date().toISOString()} questions={attempt.exam.questions} initialAnswers={Object.fromEntries(attempt.answers.map((answer) => [answer.questionId, answer.value]))} />;
}

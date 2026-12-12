import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default function MistakesPage() {
  return <Suspense fallback={<p role="status">Đang tải sổ tay lỗi sai…</p>}><MistakesContent /></Suspense>;
}

async function MistakesContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const mistakes = await prisma.mistake.findMany({
    where: { userId: session.user.id, lessonStep: { lesson: { published: true, curriculum: { status: "PUBLISHED" } } } },
    orderBy: { lastMadeAt: "desc" }, take: 100,
    select: { id: true, userAnswer: true, count: true, resolvedAt: true, lessonStep: { select: { content: true, correctAnswer: true, explanation: true, lesson: { select: { title: true, slug: true } } } } },
  });
  return <><div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Sổ tay</p><h1>Sổ tay lỗi sai</h1></div></div><section className="roadmap-intro"><p className="eyebrow">ÔN TẬP CỦA BẠN</p><h2>Mỗi lỗi là một cơ hội học lại.</h2><p>Câu trả lời sai được lưu sau khi bạn làm bài. Trả lời đúng ở lần thử tiếp theo sẽ đánh dấu lỗi đã sửa.</p><Link href="/app/mistakes/review" className="lesson-link">Ôn các câu cần sửa →</Link></section>{mistakes.length === 0 ? <div className="dashboard-empty"><h3>Chưa có lỗi sai nào</h3><p>Khi bạn trả lời sai trong bài học, nội dung sẽ xuất hiện tại đây.</p><Link href="/app/roadmap" className="lesson-link">Đến lộ trình →</Link></div> : <div className="lesson-list">{mistakes.map((mistake) => <article className="mistake-card" key={mistake.id}><p className="lesson-meta">{mistake.resolvedAt ? "ĐÃ SỬA" : "CẦN ÔN"} · {mistake.count} LẦN TRẢ LỜI SAI</p><h3>{mistake.lessonStep.content}</h3><p>Câu trả lời gần nhất: <strong>{mistake.userAnswer}</strong></p><p>Đáp án: <strong>{mistake.lessonStep.correctAnswer}</strong></p>{mistake.lessonStep.explanation && <p>{mistake.lessonStep.explanation}</p>}<Link className="lesson-link" href={`/app/lessons/${mistake.lessonStep.lesson.slug}`}>Bài học: {mistake.lessonStep.lesson.title} →</Link></article>)}</div>}</>;
}

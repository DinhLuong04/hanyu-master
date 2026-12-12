import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import { MistakeReview } from "@/features/mistakes/mistake-review";
import { prisma } from "@/lib/prisma";

export default function ReviewPage() {
  return <Suspense fallback={<p role="status">Đang tải các câu cần ôn…</p>}><ReviewContent /></Suspense>;
}

async function ReviewContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const mistakes = await prisma.mistake.findMany({
    where: { userId: session.user.id, resolvedAt: null, lessonStep: { type: "QUIZ", lesson: { published: true, curriculum: { status: "PUBLISHED" } } } },
    orderBy: { lastMadeAt: "desc" }, take: 100,
    select: { id: true, lessonStep: { select: { content: true, options: true, lesson: { select: { title: true } } } } },
  });
  return <>
    <div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Sổ tay / Ôn tập</p><h1>Ôn lỗi sai</h1></div></div>
    <section className="roadmap-intro"><p className="eyebrow">CÂU HỎI TỪ BÀI HỌC CỦA BẠN</p><h2>Học lại từng câu chưa đúng.</h2><p>Trả lời đúng để đánh dấu đã sửa. Lịch sử số lần sai vẫn được giữ lại.</p><Link href="/app/mistakes" className="lesson-link">← Về sổ tay lỗi sai</Link></section>
    {mistakes.length ? <MistakeReview items={mistakes.map((item) => ({ id: item.id, question: item.lessonStep.content, options: item.lessonStep.options, lesson: item.lessonStep.lesson.title }))} /> : <div className="dashboard-empty"><h2>Không có câu nào cần ôn</h2><p>Khi làm sai câu hỏi trong bài học, bạn có thể quay lại đây để luyện tập.</p><Link href="/app/roadmap" className="lesson-link">Đến lộ trình →</Link></div>}
  </>;
}

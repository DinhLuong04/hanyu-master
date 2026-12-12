import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { StartExam } from "@/features/exams/start-exam";
import { prisma } from "@/lib/prisma";

export default function ExamsPage() {
  return <Suspense fallback={<p role="status">Đang tải bài kiểm tra…</p>}><ExamsContent /></Suspense>;
}

async function ExamsContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const exams = await prisma.exam.findMany({
    where: { published: true, curriculum: { status: "PUBLISHED" }, questions: { some: {} } },
    select: { id: true, slug: true, title: true, durationMinutes: true, _count: { select: { questions: true } }, attempts: { where: { userId: session.user.id }, orderBy: { startedAt: "desc" }, take: 5, select: { id: true, status: true, score: true } } },
  });
  return <><div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Kiểm tra</p><h1>Bài kiểm tra mẫu</h1></div></div><section className="roadmap-intro"><p className="eyebrow">LUYỆN TẬP</p><h2>Kiểm tra những gì bạn đã học.</h2><p>Đề mẫu do dự án biên soạn để luyện tập, không phải đề thi HSK chính thức.</p></section>{exams.length === 0 ? <div className="dashboard-empty"><h3>Chưa có bài kiểm tra mẫu</h3><p>Nội dung sẽ xuất hiện sau khi giáo trình mẫu được nạp.</p></div> : <div className="lesson-list">{exams.map((exam) => <article className="mistake-card" key={exam.id}><p className="lesson-meta">MẪU · {exam._count.questions} CÂU · {exam.durationMinutes} PHÚT</p><h3>{exam.title}</h3><StartExam slug={exam.slug} /><div className="exam-history">{exam.attempts.map((attempt) => <Link key={attempt.id} href={`/app/exams/${attempt.id}`}>{attempt.status === "COMPLETED" ? `Kết quả: ${attempt.score}/100` : "Tiếp tục bài đang làm"} →</Link>)}</div></article>)}</div>}</>;
}

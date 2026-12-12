import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default function RoadmapPage() {
  return <Suspense fallback={<p role="status">Đang tải lộ trình…</p>}><RoadmapContent /></Suspense>;
}

async function RoadmapContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const lessons = await prisma.lesson.findMany({
    where: { published: true, curriculum: { status: "PUBLISHED" } },
    orderBy: { position: "asc" },
    select: {
      id: true, slug: true, title: true, description: true, level: true,
      curriculum: { select: { version: true } },
      progress: { where: { userId: session.user.id }, select: { currentStep: true, completedAt: true } },
    },
  });

  return (
    <>
      <div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Lộ trình</p><h1>Lộ trình học</h1></div></div>
      <section className="roadmap-intro">
        <p className="eyebrow">GIÁO TRÌNH MẪU</p>
        <h2>Mỗi ngày một bước nhỏ.</h2>
        <p>Đây là nội dung mẫu để trải nghiệm bài học, chưa phải giáo trình HSK đầy đủ.</p>
      </section>
      {lessons.length === 0 ? (
        <div className="dashboard-empty"><h3>Chưa có bài học</h3><p>Giáo trình mẫu chưa được thêm vào cơ sở dữ liệu.</p></div>
      ) : (
        <div className="lesson-list">
          {lessons.map((lesson) => {
            const progress = lesson.progress[0];
            const status = progress?.completedAt ? "Đã hoàn thành" : progress?.currentStep ? "Đang học" : "Sẵn sàng";
            return <article className="lesson-card" key={lesson.id}>
              <span className="lesson-icon"><BookOpen size={20} aria-hidden="true" /></span>
              <div className="lesson-card-copy"><p className="lesson-meta">{lesson.level.replace("HSK", "HSK ")} · MẪU {lesson.curriculum.version} · {status}</p><h3>{lesson.title}</h3><p>{lesson.description}</p></div>
              <Link href={`/app/lessons/${lesson.slug}`} className="lesson-link">{progress?.completedAt ? "Xem kết quả" : progress?.currentStep ? "Tiếp tục" : "Bắt đầu"}<ArrowRight size={17} aria-hidden="true" /></Link>
            </article>;
          })}
        </div>
      )}
    </>
  );
}

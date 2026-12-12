import { notFound } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import { LessonPlayer } from "@/features/lessons/lesson-player";
import { prisma } from "@/lib/prisma";

export default function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<p role="status">Đang tải bài học…</p>}><LessonContent params={params} /></Suspense>;
}

async function LessonContent({ params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return null;
  const { slug } = await params;
  const lesson = await prisma.lesson.findFirst({
    where: { slug, published: true, curriculum: { status: "PUBLISHED" } },
    select: {
      id: true, title: true,
      steps: { orderBy: { position: "asc" }, select: { position: true, type: true, title: true, content: true, pinyin: true, translation: true, options: true } },
      progress: { where: { userId: session.user.id }, select: { currentStep: true, completedAt: true } },
    },
  });
  if (!lesson || lesson.steps.length === 0) notFound();
  const progress = lesson.progress[0];
  return <LessonPlayer key={`${lesson.id}-${progress?.currentStep ?? 0}-${Boolean(progress?.completedAt)}`} slug={slug} title={lesson.title} steps={lesson.steps} currentStep={progress?.currentStep ?? 0} completed={Boolean(progress?.completedAt)} />;
}

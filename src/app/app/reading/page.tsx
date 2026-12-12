import { Suspense } from "react";
import { auth } from "@/auth";
import { publicPassage } from "@/features/reading/content";
import { ReadingPlayer } from "@/features/reading/reading-player";
import { prisma } from "@/lib/prisma";

export default function ReadingPage() {
  return <Suspense fallback={<p role="status">Đang tải bài đọc…</p>}><ReadingContent /></Suspense>;
}

async function ReadingContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const passage = publicPassage("chao-hoi");
  if (!passage) return null;
  const [words, progress] = await Promise.all([
    prisma.vocabulary.findMany({ where: { simplified: { in: [...new Set(passage.lines.map((line) => line.word))] }, curriculum: { code: "hanyu-sample", version: "1.0", status: "PUBLISHED" } }, select: { id: true, simplified: true, pinyin: true, meaningVi: true, progress: { where: { userId: session.user.id }, select: { favorite: true, inReview: true } } } }),
    prisma.readingProgress.findUnique({ where: { userId_passageSlug: { userId: session.user.id, passageSlug: passage.slug } }, select: { attempts: true, completedAt: true } }),
  ]);
  return <>
    <div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Luyện đọc</p><h1>Luyện đọc</h1></div></div>
    <section className="roadmap-intro"><p className="eyebrow">BÀI ĐỌC MẪU · {passage.level}</p><h2>{passage.title}</h2><p>Một đoạn hội thoại ngắn tự biên soạn để làm quen; chưa phải bộ bài đọc HSK đầy đủ.</p></section>
    <ReadingPlayer passage={passage} words={words.map((word) => ({ id: word.id, simplified: word.simplified, pinyin: word.pinyin, meaningVi: word.meaningVi, favorite: Boolean(word.progress[0]?.favorite), inReview: Boolean(word.progress[0]?.inReview) }))} completed={Boolean(progress?.completedAt)} attempts={progress?.attempts ?? 0} />
  </>;
}

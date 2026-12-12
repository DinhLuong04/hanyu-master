import { Suspense } from "react";
import { auth } from "@/auth";
import { SpeakChinese } from "@/features/audio/speak-chinese";
import { VocabularyActions } from "@/features/vocabulary/vocabulary-actions";
import { prisma } from "@/lib/prisma";

export default function VocabularyPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<p role="status">Đang tải từ vựng…</p>}><VocabularyContent searchParams={searchParams} /></Suspense>;
}

async function VocabularyContent({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return null;
  const q = (await searchParams).q?.trim().slice(0, 100) ?? "";
  const words = await prisma.vocabulary.findMany({
    where: { curriculum: { status: "PUBLISHED" }, ...(q ? { OR: [{ simplified: { contains: q } }, { traditional: { contains: q } }, { pinyin: { contains: q, mode: "insensitive" } }, { meaningVi: { contains: q, mode: "insensitive" } }] } : {}) },
    orderBy: { simplified: "asc" }, take: 100,
    select: { id: true, simplified: true, traditional: true, pinyin: true, meaningVi: true, level: true, progress: { where: { userId: session.user.id }, select: { favorite: true, inReview: true } } },
  });
  return <>
    <div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Từ vựng</p><h1>Từ vựng</h1></div></div>
    <section className="roadmap-intro"><p className="eyebrow">TỪ VỰNG MẪU</p><h2>Lưu những từ bạn muốn nhớ.</h2><p>Danh sách hiện chỉ có nội dung mẫu, chưa phải bộ từ vựng HSK đầy đủ.</p></section>
    <form className="word-search" action="/app/vocabulary"><label htmlFor="word-search">Tìm chữ Hán, Pinyin hoặc tiếng Việt</label><div><input id="word-search" name="q" defaultValue={q} maxLength={100} /><button type="submit">Tìm kiếm</button></div></form>
    {words.length === 0 ? <div className="dashboard-empty"><h3>Không tìm thấy từ vựng</h3><p>Hãy thử từ khóa khác hoặc kiểm tra giáo trình mẫu đã được nạp.</p></div> : <div className="word-list">{words.map((word) => <article key={word.id} className="word-card"><p className="lesson-meta">{word.level.replace("HSK", "HSK ")} · MẪU</p><h3 lang="zh-Hans">{word.simplified}</h3><p>{word.pinyin} · {word.meaningVi}</p>{word.traditional && word.traditional !== word.simplified && <p>Phồn thể: <span lang="zh-Hant">{word.traditional}</span></p>}<SpeakChinese text={word.simplified} /><VocabularyActions key={`${word.id}-${Boolean(word.progress[0]?.favorite)}-${Boolean(word.progress[0]?.inReview)}`} id={word.id} favorite={Boolean(word.progress[0]?.favorite)} inReview={Boolean(word.progress[0]?.inReview)} /></article>)}</div>}
  </>;
}

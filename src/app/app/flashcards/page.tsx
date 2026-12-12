import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import { FlashcardPlayer } from "@/features/flashcards/flashcard-player";
import { prisma } from "@/lib/prisma";

export default function FlashcardsPage() {
  return <Suspense fallback={<p role="status">Đang tải thẻ ôn tập…</p>}><FlashcardsContent /></Suspense>;
}

async function FlashcardsContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const card = await prisma.userVocabularyProgress.findFirst({
    where: { userId: session.user.id, inReview: true, nextReviewAt: { lte: new Date() }, vocabulary: { curriculum: { status: "PUBLISHED" } } },
    orderBy: { nextReviewAt: "asc" },
    select: { id: true, revision: true, vocabulary: { select: { simplified: true, pinyin: true, meaningVi: true } } },
  });
  return <><div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Ôn tập</p><h1>Thẻ ôn tập</h1></div></div>{card ? <FlashcardPlayer key={`${card.id}-${card.revision}`} card={card} /> : <div className="dashboard-empty"><h2>Không có thẻ đến hạn</h2><p>Bạn có thể thêm từ mới vào danh sách ôn tập. Thẻ đã đánh giá sẽ xuất hiện lại khi đến hạn.</p><Link className="lesson-link" href="/app/vocabulary">Đến từ vựng →</Link></div>}</>;
}

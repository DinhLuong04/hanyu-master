import { Suspense } from "react";
import { auth } from "@/auth";
import { ListeningPractice } from "@/features/listening/listening-practice";
import { SentencePractice } from "@/features/listening/sentence-practice";
import { listeningSentences } from "@/features/listening/sentences";
import { prisma } from "@/lib/prisma";

export default function ListeningPage() {
  return <Suspense fallback={<p role="status">Đang tải luyện nghe…</p>}><ListeningContent /></Suspense>;
}

async function ListeningContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const words = await prisma.vocabulary.findMany({
    where: { curriculum: { status: "PUBLISHED" } },
    orderBy: { simplified: "asc" }, take: 100,
    select: { id: true, simplified: true },
  });
  return <>
    <div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Luyện nghe</p><h1>Luyện nghe</h1></div></div>
    <section className="roadmap-intro"><p className="eyebrow">LUYỆN NGHE MẪU</p><h2>Nghe và viết lại từ tiếng Trung.</h2><p>Nhấn nghe, rồi nhập chữ Hán giản thể bạn nghe được. Âm thanh được tạo bởi giọng đọc của trình duyệt, không phải bản ghi âm hay đề thi chính thức.</p><p>Kết quả của lượt luyện này không được lưu khi bạn rời trang.</p></section>
    {words.length ? <ListeningPractice words={words} /> : <div className="dashboard-empty"><h3>Chưa có từ mẫu</h3><p>Hãy nạp giáo trình mẫu trước khi luyện nghe.</p></div>}
    <SentencePractice sentences={listeningSentences()} />
  </>;
}

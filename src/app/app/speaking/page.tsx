import { Suspense } from "react";
import { auth } from "@/auth";
import { SpeakingPractice } from "@/features/speaking/speaking-practice";
import { prisma } from "@/lib/prisma";

export default function SpeakingPage() {
  return <Suspense fallback={<p role="status">Đang tải luyện nói…</p>}><SpeakingContent /></Suspense>;
}

async function SpeakingContent() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [words, attempts] = await Promise.all([
    prisma.vocabulary.findMany({ where: { curriculum: { status: "PUBLISHED" } }, orderBy: { simplified: "asc" }, take: 100, select: { id: true, simplified: true, pinyin: true, meaningVi: true } }),
    prisma.speakingAttempt.findMany({ where: { userId: session.user.id, vocabulary: { curriculum: { status: "PUBLISHED" } } }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, transcript: true, contentMatch: true, vocabulary: { select: { simplified: true } } } }),
  ]);
  return <><div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Luyện nói</p><h1>Luyện nói</h1></div></div><section className="roadmap-intro"><p className="eyebrow">NHẬN DẠNG NỘI DUNG</p><h2>Thử nói một từ tiếng Trung.</h2><p>Trình duyệt sẽ xin quyền microphone khi bạn bắt đầu. Âm thanh có thể được trình duyệt gửi tới dịch vụ nhận dạng; ứng dụng chỉ lưu văn bản khi bạn chọn lưu, không lưu bản ghi âm.</p><p>Kết quả chỉ so sánh chữ được nhận dạng, không đánh giá thanh điệu hay độ chuẩn phát âm.</p></section>{words.length ? <SpeakingPractice words={words} /> : <div className="dashboard-empty"><h3>Chưa có từ mẫu</h3><p>Hãy nạp giáo trình mẫu trước khi luyện nói.</p></div>}<section className="dashboard-empty"><h2>Lần luyện gần đây</h2>{attempts.length ? <ul>{attempts.map((attempt) => <li key={attempt.id}>{attempt.vocabulary.simplified}: {attempt.transcript} — {attempt.contentMatch ? "Chữ nhận dạng khớp" : "Chữ nhận dạng chưa khớp"}</li>)}</ul> : <p>Chưa có kết quả được lưu.</p>}</section></>;
}

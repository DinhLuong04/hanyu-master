import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { TutorChat } from "@/features/ai-tutor/tutor-chat";
import { prisma } from "@/lib/prisma";

export default function AIPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  return <Suspense fallback={<p role="status">Đang tải gia sư AI…</p>}><AIContent searchParams={searchParams} /></Suspense>;
}

async function AIContent({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return null;
  const { c } = await searchParams;
  const [conversations, selected] = await Promise.all([
    prisma.aIConversation.findMany({ where: { userId: session.user.id }, orderBy: { updatedAt: "desc" }, take: 20, select: { id: true, title: true } }),
    c ? prisma.aIConversation.findFirst({ where: { id: c, userId: session.user.id }, select: { id: true, messages: { orderBy: { createdAt: "asc" }, take: 100, select: { id: true, role: true, content: true, complete: true } } } }) : null,
  ]);
  if (c && !selected) notFound();
  const configured = Boolean(process.env.OPENAI_API_KEY?.trim() && process.env.OPENAI_MODEL?.trim());
  return <><div className="app-topbar"><div><p className="app-breadcrumb">Không gian học / Gia sư AI</p><h1>Gia sư AI</h1></div></div><p className="exam-note">Khi sử dụng, tin nhắn, trình độ, mục tiêu và một số từ bạn đã thêm vào ôn tập sẽ được gửi tới OpenAI để tạo câu trả lời.</p><div className="tutor-layout"><aside className="tutor-history"><Link className="lesson-link" href="/app/ai">+ Cuộc trò chuyện mới</Link><h2>Gần đây</h2>{conversations.length ? conversations.map((conversation) => <Link className="tutor-history-link" href={`/app/ai?c=${encodeURIComponent(conversation.id)}`} key={conversation.id}>{conversation.title}</Link>) : <p>Chưa có cuộc trò chuyện.</p>}</aside><TutorChat key={selected?.id ?? "new"} initialConversationId={selected?.id} initialMessages={selected?.messages ?? []} configured={configured} /></div></>;
}

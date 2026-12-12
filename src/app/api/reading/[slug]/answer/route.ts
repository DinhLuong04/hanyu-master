import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { getPassage } from "@/features/reading/content";
import { prisma } from "@/lib/prisma";

const schema = z.object({ answer: z.string().min(1).max(200) });

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  const passage = getPassage((await params).slug);
  if (!passage) return NextResponse.json({ message: "Không tìm thấy bài đọc." }, { status: 404 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success || !passage.options.some((option) => option === parsed.data.answer)) {
    return NextResponse.json({ message: "Hãy chọn một đáp án hợp lệ." }, { status: 400 });
  }
  const correct = parsed.data.answer === passage.correctAnswer;
  const userId = session.user.id;
  // PostgreSQL's atomic upsert preserves each concurrent attempt and never clears completion.
  await prisma.readingProgress.upsert({
    where: { userId_passageSlug: { userId, passageSlug: passage.slug } },
    create: { userId, passageSlug: passage.slug, attempts: 1, ...(correct ? { completedAt: new Date() } : {}) },
    update: { attempts: { increment: 1 }, ...(correct ? { completedAt: new Date() } : {}) },
  });
  return NextResponse.json({ correct, message: correct ? "Chính xác! Bạn đã hoàn thành bài đọc." : "Chưa đúng. Hãy đọc lại và thử tiếp nhé." }, { headers: { "Cache-Control": "no-store" } });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { scheduleReview } from "@/features/flashcards/schedule";
import { prisma } from "@/lib/prisma";

const schema = z.object({ rating: z.enum(["AGAIN", "HARD", "GOOD", "EASY"]), revision: z.number().int().nonnegative() });

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 });
  const { id } = await context.params;
  const now = new Date();
  const card = await prisma.userVocabularyProgress.findFirst({ where: { id, userId: session.user.id, inReview: true, nextReviewAt: { lte: now }, vocabulary: { curriculum: { status: "PUBLISHED" } } } });
  if (!card || card.revision !== input.data.revision) return NextResponse.json({ message: "Thẻ đã thay đổi hoặc chưa đến hạn. Hãy tải lại." }, { status: 409 });
  const next = scheduleReview(card, input.data.rating, now);
  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.userVocabularyProgress.updateMany({ where: { id, userId: session.user.id, revision: input.data.revision, inReview: true, nextReviewAt: { lte: now } }, data: { ...next, reviewCount: { increment: 1 }, revision: { increment: 1 } } });
    if (result.count) await tx.flashcardReview.create({ data: { progressId: id, rating: input.data.rating, reviewedAt: now, dueAt: next.nextReviewAt } });
    return result.count;
  });
  if (!updated) return NextResponse.json({ message: "Thẻ đã thay đổi. Hãy tải lại." }, { status: 409 });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("favorite"), value: z.boolean() }),
  z.object({ action: z.literal("addReview") }),
]);

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 });
  const { id } = await context.params;
  const word = await prisma.vocabulary.findFirst({ where: { id, curriculum: { status: "PUBLISHED" } }, select: { id: true } });
  if (!word) return NextResponse.json({ message: "Không tìm thấy từ vựng." }, { status: 404 });
  const key = { userId: session.user.id, vocabularyId: id };
  if (parsed.data.action === "favorite") {
    await prisma.userVocabularyProgress.upsert({ where: { userId_vocabularyId: key }, create: { ...key, favorite: parsed.data.value }, update: { favorite: parsed.data.value } });
  } else {
    await prisma.$transaction(async (tx) => {
      await tx.userVocabularyProgress.upsert({ where: { userId_vocabularyId: key }, create: { ...key, inReview: true, nextReviewAt: new Date() }, update: { inReview: true } });
      await tx.userVocabularyProgress.updateMany({ where: { ...key, nextReviewAt: null }, data: { nextReviewAt: new Date() } });
    });
  }
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { matchesTranscript } from "@/features/speaking/match";
import { prisma } from "@/lib/prisma";

const schema = z.object({ vocabularyId: z.string().min(1).max(100), transcript: z.string().trim().min(1).max(200) });
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Nội dung nhận dạng không hợp lệ." }, { status: 400 });
  const word = await prisma.vocabulary.findFirst({ where: { id: input.data.vocabularyId, curriculum: { status: "PUBLISHED" } }, select: { id: true, simplified: true } });
  if (!word) return NextResponse.json({ message: "Không tìm thấy từ vựng." }, { status: 404 });
  const contentMatch = matchesTranscript(word.simplified, input.data.transcript);
  await prisma.speakingAttempt.create({ data: { userId: session.user.id, vocabularyId: word.id, transcript: input.data.transcript, contentMatch } });
  return NextResponse.json({ contentMatch });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { matchesTranscript } from "@/features/speaking/match";
import { prisma } from "@/lib/prisma";

const schema = z.object({ vocabularyId: z.string().min(1).max(100), answer: z.string().trim().min(1).max(200), showAnswer: z.boolean().optional() });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Hãy nhập câu trả lời hợp lệ." }, { status: 400 });
  const word = await prisma.vocabulary.findFirst({ where: { id: input.data.vocabularyId, curriculum: { status: "PUBLISHED" } }, select: { simplified: true, pinyin: true, meaningVi: true } });
  if (!word) return NextResponse.json({ message: "Không tìm thấy từ vựng." }, { status: 404 });
  const correct = matchesTranscript(word.simplified, input.data.answer);
  const result = correct ? { correct, word } : input.data.showAnswer ? { correct, revealed: true, word } : { correct };
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}

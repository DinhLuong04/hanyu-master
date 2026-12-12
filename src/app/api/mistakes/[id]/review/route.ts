import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ answer: z.string().min(1).max(200) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Hãy chọn một đáp án hợp lệ." }, { status: 400 });
  const { id } = await params;
  const userId = session.user.id;
  const mistake = await prisma.mistake.findFirst({ where: { id, userId, lessonStep: { type: "QUIZ", lesson: { published: true, curriculum: { status: "PUBLISHED" } } } }, select: { resolvedAt: true, lessonStep: { select: { options: true, correctAnswer: true, explanation: true } } } });
  if (!mistake) return NextResponse.json({ message: "Không tìm thấy câu cần ôn." }, { status: 404 });
  if (!mistake.lessonStep.options.includes(input.data.answer)) return NextResponse.json({ message: "Hãy chọn một đáp án hợp lệ." }, { status: 400 });
  if (mistake.resolvedAt) return NextResponse.json({ message: "Câu này đã được sửa. Hãy tải lại trang." }, { status: 409 });
  const correct = input.data.answer === mistake.lessonStep.correctAnswer;
  const now = new Date();
  const updated = await prisma.mistake.updateMany({ where: { id, userId, resolvedAt: null }, data: correct ? { resolvedAt: now } : { userAnswer: input.data.answer, count: { increment: 1 }, lastMadeAt: now } });
  if (!updated.count) return NextResponse.json({ message: "Câu này đã được sửa. Hãy tải lại trang." }, { status: 409 });
  return NextResponse.json({ correct, ...(correct ? { explanation: mistake.lessonStep.explanation } : {}) }, { headers: { "Cache-Control": "no-store" } });
}

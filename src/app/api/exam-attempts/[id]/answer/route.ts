import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { finishAttempt } from "@/features/exams/server";
import { prisma } from "@/lib/prisma";

const schema = z.object({ questionId: z.string().min(1).max(100), value: z.string().min(1).max(200) });
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 });
  const { id } = await context.params;
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "ExamAttempt" WHERE id = ${id} AND "userId" = ${session.user.id} FOR UPDATE`;
    const attempt = await tx.examAttempt.findFirst({ where: { id, userId: session.user.id }, select: { examId: true, status: true, deadlineAt: true } });
    if (!attempt) return "missing";
    if (attempt.status === "COMPLETED") return "closed";
    const now = new Date();
    if (attempt.deadlineAt <= now) { await finishAttempt(tx, id, session.user.id, now); return "closed"; }
    const question = await tx.examQuestion.findFirst({ where: { id: input.data.questionId, examId: attempt.examId }, select: { id: true, options: true } });
    if (!question || !question.options.includes(input.data.value)) return "invalid";
    await tx.examAnswer.upsert({ where: { attemptId_questionId: { attemptId: id, questionId: question.id } }, create: { attemptId: id, questionId: question.id, value: input.data.value }, update: { value: input.data.value } });
    return "saved";
  });
  if (result === "missing") return NextResponse.json({ message: "Không tìm thấy bài làm." }, { status: 404 });
  if (result === "closed") return NextResponse.json({ message: "Bài làm đã kết thúc.", completed: true }, { status: 409 });
  if (result === "invalid") return NextResponse.json({ message: "Câu trả lời không hợp lệ." }, { status: 400 });
  return NextResponse.json({ ok: true });
}

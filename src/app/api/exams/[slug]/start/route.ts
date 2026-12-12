import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { finishAttempt } from "@/features/exams/server";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  const { slug } = await context.params;
  const exam = await prisma.exam.findFirst({ where: { slug, published: true, curriculum: { status: "PUBLISHED" }, questions: { some: {} } }, select: { id: true, durationMinutes: true } });
  if (!exam) return NextResponse.json({ message: "Không tìm thấy bài kiểm tra." }, { status: 404 });
  const attempt = await prisma.$transaction(async (tx) => {
    // Serialize starts for the same user so retries cannot create duplicate active attempts.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${session.user.id} FOR UPDATE`;
    const now = new Date();
    const existing = await tx.examAttempt.findFirst({ where: { userId: session.user.id, examId: exam.id, status: "IN_PROGRESS" }, orderBy: { startedAt: "desc" } });
    if (existing) {
      if (existing.deadlineAt <= now) {
        await tx.$queryRaw`SELECT id FROM "ExamAttempt" WHERE id = ${existing.id} AND "userId" = ${session.user.id} FOR UPDATE`;
        await finishAttempt(tx, existing.id, session.user.id, now);
      }
      return existing;
    }
    return tx.examAttempt.create({ data: { userId: session.user.id, examId: exam.id, deadlineAt: new Date(now.getTime() + exam.durationMinutes * 60_000) } });
  });
  return NextResponse.json({ id: attempt.id });
}

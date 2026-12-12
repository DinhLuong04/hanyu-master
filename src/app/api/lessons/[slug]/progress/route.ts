import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const inputSchema = z.object({ step: z.number().int().nonnegative(), answer: z.string().max(200).optional() });

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = inputSchema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 });
  const { slug } = await context.params;
  const lesson = await prisma.lesson.findFirst({
    where: { slug, published: true, curriculum: { status: "PUBLISHED" } },
    select: { id: true, steps: { orderBy: { position: "asc" }, select: { position: true, type: true, options: true, correctAnswer: true } } },
  });
  if (!lesson || lesson.steps.length === 0) return NextResponse.json({ message: "Không tìm thấy bài học." }, { status: 404 });
  const step = lesson.steps[input.data.step];
  if (!step || step.position !== input.data.step) return NextResponse.json({ message: "Bước học không hợp lệ." }, { status: 400 });
  const progress = await prisma.userLessonProgress.findUnique({ where: { userId_lessonId: { userId: session.user.id, lessonId: lesson.id } }, select: { currentStep: true, completedAt: true } });
  if (progress?.completedAt || (progress?.currentStep ?? 0) !== input.data.step) return NextResponse.json({ message: "Tiến độ đã thay đổi. Hãy tải lại bài học." }, { status: 409 });
  if (step.type === "QUIZ") {
    if (!input.data.answer || !step.options.includes(input.data.answer)) return NextResponse.json({ message: "Hãy chọn một đáp án." }, { status: 400 });
    if (input.data.answer !== step.correctAnswer) return NextResponse.json({ correct: false, message: "Chưa đúng. Hãy thử lại nhé." });
  }

  const next = input.data.step + 1;
  const advanced = await prisma.$transaction(async (tx) => {
    await tx.userLessonProgress.upsert({
      where: { userId_lessonId: { userId: session.user.id, lessonId: lesson.id } },
      create: { userId: session.user.id, lessonId: lesson.id },
      update: {},
    });
    return tx.userLessonProgress.updateMany({
      where: { userId: session.user.id, lessonId: lesson.id, currentStep: input.data.step, completedAt: null },
      data: { currentStep: next, ...(next === lesson.steps.length ? { completedAt: new Date() } : {}) },
    });
  });
  if (advanced.count !== 1) return NextResponse.json({ message: "Tiến độ đã thay đổi. Hãy tải lại bài học." }, { status: 409 });
  return NextResponse.json({ correct: true, completed: next === lesson.steps.length });
}

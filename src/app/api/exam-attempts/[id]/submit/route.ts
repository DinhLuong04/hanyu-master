import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { finishAttempt } from "@/features/exams/server";
import { prisma } from "@/lib/prisma";

const schema = z.object({ automatic: z.boolean().default(false) });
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
    const attempt = await tx.examAttempt.findFirst({ where: { id, userId: session.user.id }, select: { status: true, deadlineAt: true } });
    if (!attempt) return "missing";
    const now = new Date();
    if (input.data.automatic && attempt.status !== "COMPLETED" && attempt.deadlineAt > now) return "early";
    await finishAttempt(tx, id, session.user.id, now);
    return "completed";
  });
  if (result === "missing") return NextResponse.json({ message: "Không tìm thấy bài làm." }, { status: 404 });
  if (result === "early") return NextResponse.json({ message: "Bài làm chưa hết giờ." }, { status: 409 });
  return NextResponse.json({ ok: true });
}

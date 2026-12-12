import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ password: z.string().min(1).max(128), confirmation: z.literal("XÓA TÀI KHOẢN") });
const windowMs = 15 * 60_000;

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Vui lòng nhập mật khẩu và cụm xác nhận." }, { status: 400 });
  const userId = session.user.id;
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
    const user = await tx.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
    if (!user?.passwordHash) return "missing";
    const now = new Date();
    const guard = await tx.accountDeletionGuard.findUnique({ where: { userId } });
    if (guard?.lockedUntil && guard.lockedUntil > now) return "locked";
    if (!(await compare(input.data.password, user.passwordHash))) {
      const failures = guard && now.getTime() - guard.lastAttemptAt.getTime() < windowMs ? guard.failures + 1 : 1;
      const data = { failures, lastAttemptAt: now, lockedUntil: failures >= 5 ? new Date(now.getTime() + windowMs) : null };
      await tx.accountDeletionGuard.upsert({ where: { userId }, create: { userId, ...data }, update: data });
      return "invalid";
    }
    await tx.user.delete({ where: { id: userId } });
    return "deleted";
  });
  if (result === "locked") return NextResponse.json({ message: "Thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại." }, { status: 429 });
  if (result !== "deleted") return NextResponse.json({ message: "Mật khẩu không đúng hoặc tài khoản không khả dụng." }, { status: 401 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

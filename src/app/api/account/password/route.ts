import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { verifySensitivePassword } from "@/features/account/verify-password";
import { isSafeNewPassword } from "@/features/auth/password";
import { prisma } from "@/lib/prisma";

const schema = z.object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().refine(isSafeNewPassword) }).refine((value) => value.currentPassword !== value.newPassword);
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Mật khẩu mới phải khác mật khẩu hiện tại, có ít nhất 12 ký tự và không quá 72 byte UTF-8." }, { status: 400 });
  const userId = session.user.id;
  const result = await prisma.$transaction(async (tx) => {
    const verified = await verifySensitivePassword(tx, userId, input.data.currentPassword);
    if (verified.status !== "ok") return verified.status;
    await tx.user.update({ where: { id: userId }, data: { passwordHash: await hash(input.data.newPassword, 12), passwordReviewedAt: new Date(), sessionVersion: { increment: 1 } } });
    await tx.accountDeletionGuard.deleteMany({ where: { userId } });
    return "updated";
  }, { timeout: 15_000 });
  if (result === "locked") return NextResponse.json({ message: "Thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại." }, { status: 429 });
  if (result !== "updated") return NextResponse.json({ message: "Mật khẩu hiện tại không đúng hoặc tài khoản không khả dụng." }, { status: 401 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

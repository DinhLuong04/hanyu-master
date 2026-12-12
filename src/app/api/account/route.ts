import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifySensitivePassword } from "@/features/account/verify-password";
import { throttleId } from "@/features/auth/throttle";

const schema = z.object({ password: z.string().min(1).max(128), confirmation: z.literal("XÓA TÀI KHOẢN") });

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Vui lòng nhập mật khẩu và cụm xác nhận." }, { status: 400 });
  const userId = session.user.id;
  const result = await prisma.$transaction(async (tx) => {
    const verified = await verifySensitivePassword(tx, userId, input.data.password);
    if (verified.status !== "ok") return verified.status;
    if (verified.email) await tx.authThrottle.deleteMany({ where: { id: { in: [throttleId("login", verified.email), throttleId("register", verified.email)] } } });
    await tx.user.delete({ where: { id: userId } });
    return "deleted";
  });
  if (result === "locked") return NextResponse.json({ message: "Thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại." }, { status: 429 });
  if (result !== "deleted") return NextResponse.json({ message: "Mật khẩu không đúng hoặc tài khoản không khả dụng." }, { status: 401 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

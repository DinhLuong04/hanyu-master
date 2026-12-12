import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isSafeNewPassword } from "@/features/auth/password";
import { reserveRegistration } from "@/features/auth/throttle";

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().refine(isSafeNewPassword),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Dữ liệu gửi lên chưa đúng định dạng." },
      { status: 400 },
    );
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Vui lòng kiểm tra tên, email và mật khẩu." },
      { status: 400 },
    );
  }

  if (!(await reserveRegistration(parsed.data.email))) return NextResponse.json({ message: "Thử quá nhiều lần. Vui lòng đợi rồi thử lại." }, { status: 429 });

  try {
    await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        passwordHash: await hash(parsed.data.password, 12),
        passwordReviewedAt: new Date(),
        profile: { create: {} },
        preference: { create: {} },
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "Email này đã được sử dụng." },
        { status: 409 },
      );
    }
    throw error;
  }

  return NextResponse.json({ message: "Tạo tài khoản thành công." }, { status: 201 });
}

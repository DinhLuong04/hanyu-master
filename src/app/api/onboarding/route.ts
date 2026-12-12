import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const onboardingSchema = z.object({
  currentLevel: z.enum(["BEGINNER", "HSK1", "HSK2", "HSK3", "HSK4"]),
  goal: z.enum(["DAILY_CONVERSATION", "HSK_EXAM", "WORK", "TRAVEL", "STUDY_IN_CHINA"]),
  dailyStudyMinutes: z.number().int().refine((value) => [15, 30, 45, 60, 90].includes(value)),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Vui lòng đăng nhập để tiếp tục." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Dữ liệu gửi lên chưa đúng định dạng." }, { status: 400 });
  }

  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Vui lòng chọn trình độ, mục tiêu và thời lượng hợp lệ." }, { status: 400 });
  }

  await prisma.userProfile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      ...parsed.data,
      onboardingCompletedAt: new Date(),
    },
    update: {
      ...parsed.data,
      onboardingCompletedAt: new Date(),
    },
  });

  return NextResponse.json({ message: "Đã lưu mục tiêu học." });
}

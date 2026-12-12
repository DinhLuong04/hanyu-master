import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { checkWriting } from "@/features/writing/exercises";

const schema = z.object({ exerciseId: z.string().min(1).max(100), answer: z.string().trim().min(1).max(200), reveal: z.boolean().optional() });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Hãy nhập câu trả lời hợp lệ." }, { status: 400 });
  const result = checkWriting(input.data.exerciseId, input.data.answer, Boolean(input.data.reveal));
  if (!result) return NextResponse.json({ message: "Bài tập hoặc câu trả lời không hợp lệ." }, { status: 400 });
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}

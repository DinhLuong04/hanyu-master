import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { checkGrammarAnswer } from "@/features/grammar/grammar";

const schema = z.object({ lessonId: z.string().min(1).max(100), answer: z.string().min(1).max(20) });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 });
  const result = checkGrammarAnswer(input.data.lessonId, input.data.answer);
  if (!result) return NextResponse.json({ message: "Bài tập hoặc câu trả lời không hợp lệ." }, { status: 400 });
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}

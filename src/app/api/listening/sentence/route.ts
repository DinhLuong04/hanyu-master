import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { checkListeningSentence } from "@/features/listening/sentences";

const schema = z.object({ id: z.string().min(1).max(100), answer: z.string().trim().min(1).max(200), reveal: z.boolean().default(false) });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  const input = schema.safeParse(body);
  if (!input.success) return NextResponse.json({ message: "Hãy nhập câu trả lời hợp lệ." }, { status: 400 });
  const result = checkListeningSentence(input.data.id, input.data.answer, input.data.reveal);
  if (!result) return NextResponse.json({ message: "Không tìm thấy câu nghe." }, { status: 404 });
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
  const userId = session.user.id;
  const data = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, createdAt: true, profile: { select: { currentLevel: true, goal: true, dailyStudyMinutes: true, onboardingCompletedAt: true } }, preference: { select: { theme: true, chineseSpeechRate: true } } } });
    const lessons = await tx.userLessonProgress.findMany({ where: { userId }, select: { currentStep: true, completedAt: true, updatedAt: true, lesson: { select: { slug: true, title: true } } } });
    const vocabulary = await tx.userVocabularyProgress.findMany({ where: { userId }, select: { favorite: true, inReview: true, repetitions: true, easeFactor: true, intervalDays: true, reviewCount: true, nextReviewAt: true, vocabulary: { select: { simplified: true, pinyin: true, meaningVi: true } }, reviews: { select: { rating: true, reviewedAt: true, dueAt: true } } } });
    const mistakes = await tx.mistake.findMany({ where: { userId }, select: { userAnswer: true, count: true, lastMadeAt: true, resolvedAt: true, lessonStep: { select: { content: true, lesson: { select: { title: true, slug: true } } } } } });
    const exams = await tx.examAttempt.findMany({ where: { userId }, select: { status: true, startedAt: true, deadlineAt: true, completedAt: true, score: true, exam: { select: { slug: true, title: true } }, answers: { select: { value: true, updatedAt: true, question: { select: { prompt: true } } } } } });
    const conversations = await tx.aIConversation.findMany({ where: { userId }, select: { title: true, createdAt: true, updatedAt: true, messages: { select: { role: true, content: true, complete: true, createdAt: true }, orderBy: { createdAt: "asc" } } } });
    const aiUsage = await tx.aIRequest.findMany({ where: { userId }, select: { status: true, model: true, inputTokens: true, outputTokens: true, createdAt: true, completedAt: true } });
    const speaking = await tx.speakingAttempt.findMany({ where: { userId }, select: { transcript: true, contentMatch: true, createdAt: true, vocabulary: { select: { simplified: true } } } });
    const reading = await tx.readingProgress.findMany({ where: { userId }, select: { passageSlug: true, attempts: true, completedAt: true, updatedAt: true } });
    return { exportedAt: new Date().toISOString(), user, lessons, vocabulary, mistakes, exams, conversations, aiUsage, speaking, reading };
  }, { isolationLevel: "RepeatableRead" });
  if (!data.user) return NextResponse.json({ message: "Không tìm thấy tài khoản." }, { status: 404 });
  return new Response(JSON.stringify(data, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="hanyu-master-data.json"', "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BookOpen, CalendarDays, Layers, Target } from "lucide-react";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

const goalNames = {
  DAILY_CONVERSATION: "Giao tiếp hằng ngày",
  HSK_EXAM: "Thi chứng chỉ HSK",
  WORK: "Công việc",
  TRAVEL: "Du lịch",
  STUDY_IN_CHINA: "Học tập tại Trung Quốc",
} as const;

const levelNames = {
  BEGINNER: "Mới bắt đầu",
  HSK1: "HSK 1",
  HSK2: "HSK 2",
  HSK3: "HSK 3",
  HSK4: "HSK 4",
} as const;

export default function LearningHomePage() {
  return <Suspense fallback={<p role="status">Đang tải tổng quan…</p>}><Dashboard /></Suspense>;
}

async function Dashboard() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const userId = session.user.id;
  const now = new Date();
  const [user, activeLesson, completedLessons, wordsInReview, dueCards] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        passwordReviewedAt: true,
        profile: {
          select: {
            currentLevel: true,
            goal: true,
            dailyStudyMinutes: true,
            onboardingCompletedAt: true,
          },
        },
      },
    }),
    prisma.userLessonProgress.findFirst({ where: { userId, currentStep: { gt: 0 }, completedAt: null, lesson: { published: true, curriculum: { status: "PUBLISHED" } } }, orderBy: { updatedAt: "desc" }, select: { lesson: { select: { title: true, slug: true } } } }),
    prisma.userLessonProgress.count({ where: { userId, completedAt: { not: null }, lesson: { published: true, curriculum: { status: "PUBLISHED" } } } }),
    prisma.userVocabularyProgress.count({ where: { userId, inReview: true, vocabulary: { curriculum: { status: "PUBLISHED" } } } }),
    prisma.userVocabularyProgress.count({ where: { userId, inReview: true, nextReviewAt: { lte: now }, vocabulary: { curriculum: { status: "PUBLISHED" } } } }),
  ]);
  const profile = user?.profile;
  const completedOnboarding = Boolean(profile?.onboardingCompletedAt);
  const firstName = session.user.name?.trim().split(/\s+/).at(-1) ?? "bạn";

  return (
    <>
      <div className="app-topbar">
        <div><p className="app-breadcrumb">Không gian học / Tổng quan</p><h1>Tổng quan hôm nay</h1></div>
      </div>
      <section className="dashboard-welcome" aria-labelledby="welcome-title">
        <p className="eyebrow">你的学习空间 · KHÔNG GIAN HỌC CỦA BẠN</p>
        <h2 id="welcome-title">Xin chào, {firstName}.</h2>
        <p>{completedOnboarding ? "Mục tiêu của bạn đã được lưu. Từng buổi học tiếp theo sẽ được lưu vào tiến độ cá nhân." : "Hành trình của bạn bắt đầu từ đây. Chọn mục tiêu và nhịp học phù hợp với bạn."}</p>
        {!completedOnboarding && <Button asChild className="dashboard-action"><Link href="/app/onboarding">Thiết lập mục tiêu học <ArrowRight aria-hidden="true" /></Link></Button>}
        {completedOnboarding && <Button asChild className="dashboard-action"><Link href={activeLesson ? `/app/lessons/${activeLesson.lesson.slug}` : "/app/roadmap"}>{activeLesson ? "Tiếp tục bài đang học" : "Xem lộ trình học"}<ArrowRight aria-hidden="true" /></Link></Button>}
      </section>

      {user && !user.passwordReviewedAt && <section className="dashboard-empty"><h3>Hãy cập nhật mật khẩu</h3><p>Tài khoản của bạn được tạo trước khi bổ sung giới hạn an toàn cho mật khẩu. Bạn có thể tiếp tục đăng nhập và đổi mật khẩu trong cài đặt.</p><Link href="/app/settings" className="lesson-link">Đến cài đặt →</Link></section>}

      <div className="dashboard-grid">
        <Card className="dashboard-card"><CardContent>
          <span className="dashboard-card-label"><Target size={17} aria-hidden="true" /> Trình độ hiện tại</span>
          <strong>{profile ? levelNames[profile.currentLevel] : "Chưa thiết lập"}</strong>
          <p>{profile?.goal ? goalNames[profile.goal] : "Chọn cấp độ phù hợp với bạn"}</p>
        </CardContent></Card>
        <Card className="dashboard-card"><CardContent>
          <span className="dashboard-card-label"><CalendarDays size={17} aria-hidden="true" /> Mục tiêu mỗi ngày</span>
          <strong>{profile?.dailyStudyMinutes ? `${profile.dailyStudyMinutes} phút` : "Chưa thiết lập"}</strong>
          <p>{profile?.dailyStudyMinutes ? "Thời lượng bạn đã chọn" : "Chọn nhịp học phù hợp"}</p>
        </CardContent></Card>
        <Card className="dashboard-card"><CardContent>
          <span className="dashboard-card-label"><BookOpen size={17} aria-hidden="true" /> Bài học</span>
          <strong>{completedLessons} bài hoàn thành</strong>
          <p>{activeLesson ? `Đang học: ${activeLesson.lesson.title}` : "Bắt đầu một bài trong lộ trình mẫu"}</p>
        </CardContent></Card>
        <Card className="dashboard-card"><CardContent>
          <span className="dashboard-card-label"><Layers size={17} aria-hidden="true" /> Từ trong danh sách ôn</span>
          <strong>{wordsInReview} từ</strong>
          <p><Link href="/app/vocabulary">Xem từ vựng mẫu →</Link></p>
        </CardContent></Card>
        <Card className="dashboard-card"><CardContent>
          <span className="dashboard-card-label"><CalendarDays size={17} aria-hidden="true" /> Thẻ đến hạn</span>
          <strong>{dueCards} thẻ</strong>
          <p><Link href="/app/flashcards">Mở ôn tập →</Link></p>
        </CardContent></Card>
      </div>

      <section className="dashboard-empty" aria-labelledby="activity-title">
        <h3 id="activity-title">Tiếp tục luyện tập</h3>
        <p>Chọn một hoạt động để tiếp tục hành trình học tiếng Trung.</p>
        <p><Link href="/app/grammar" className="lesson-link">Ngữ pháp →</Link> · <Link href="/app/reading" className="lesson-link">Luyện đọc →</Link> · <Link href="/app/listening" className="lesson-link">Luyện nghe →</Link> · <Link href="/app/writing" className="lesson-link">Luyện viết câu →</Link> · <Link href="/app/mistakes" className="lesson-link">Sổ tay lỗi sai →</Link> · <Link href="/app/exams" className="lesson-link">Bài kiểm tra mẫu →</Link> · <Link href="/app/ai" className="lesson-link">Gia sư AI →</Link> · <Link href="/app/speaking" className="lesson-link">Luyện nói →</Link> · <Link href="/app/settings" className="lesson-link">Dữ liệu cá nhân →</Link></p>
      </section>
    </>
  );
}

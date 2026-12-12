import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { OnboardingForm } from "@/features/onboarding/onboarding-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Mục tiêu học" };

export default function OnboardingPage() {
  return <Suspense fallback={<p role="status">Đang tải mục tiêu học…</p>}><OnboardingContent /></Suspense>;
}

async function OnboardingContent() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await prisma.userProfile.findUnique({ where: { userId: session.user.id } });

  return (
    <>
      <div className="app-topbar">
        <div><p className="app-breadcrumb">Không gian học / Thiết lập</p><h1>Tạo lộ trình của bạn</h1></div>
      </div>
      <section className="onboarding-intro">
        <p className="eyebrow">先了解你 · BẮT ĐẦU TỪ BẠN</p>
        <h2>Một vài lựa chọn để học đúng nhịp.</h2>
        <p>Thông tin này được lưu trong hồ sơ của bạn và dùng để cá nhân hóa lộ trình học.</p>
      </section>
      <OnboardingForm initialValues={{
        currentLevel: profile?.currentLevel ?? "BEGINNER",
        goal: profile?.goal ?? "DAILY_CONVERSATION",
        dailyStudyMinutes: profile?.dailyStudyMinutes ?? 15,
      }} />
    </>
  );
}

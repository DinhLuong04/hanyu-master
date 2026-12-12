import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppNavigation } from "@/components/app-navigation";

export default function LearningLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<div className="loading-state" role="status">Đang mở không gian học của bạn.</div>}>
      <AuthenticatedLearningLayout>{children}</AuthenticatedLearningLayout>
    </Suspense>
  );
}

async function AuthenticatedLearningLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="app-frame">
      <AppNavigation name={session.user.name ?? "Người học"} email={session.user.email ?? ""} />
      <main className="app-content"><div className="app-content-inner">{children}</div></main>
    </div>
  );
}

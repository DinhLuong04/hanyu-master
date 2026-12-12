import Link from "next/link";
import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Headphones,
  Home,
  Layers,
  LogOut,
  Mic,
  NotebookPen,
  Route,
  Settings,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { signOut } from "@/auth";

const futureItems = [
  { label: "Bài học", icon: BookOpen },
  { label: "Thống kê", icon: ChartNoAxesColumnIncreasing },
];

async function logOut() {
  "use server";
  await signOut({ redirectTo: "/" });
}

function SignOutControl() {
  return (
    <form action={logOut}>
      <Button variant="ghost" className="sign-out-button" type="submit">
        <LogOut aria-hidden="true" /> Đăng xuất
      </Button>
    </form>
  );
}

export function AppNavigation({ name, email }: { name: string; email: string }) {
  const initial = (name || email).trim().charAt(0).toLocaleUpperCase("vi-VN");

  return (
    <>
      <aside className="app-sidebar">
        <Link href="/" className="brand-lockup"><BrandMark /><span>HanYu <strong>Master</strong></span></Link>
        <nav className="app-nav" aria-label="Điều hướng học tập">
          <p className="nav-label">KHÔNG GIAN HỌC</p>
          <Link href="/app"><Home size={18} aria-hidden="true" />Tổng quan</Link>
          <Link href="/app/roadmap"><Route size={18} aria-hidden="true" />Lộ trình học</Link>
          <Link href="/app/vocabulary"><Layers size={18} aria-hidden="true" />Từ vựng</Link>
          <Link href="/app/flashcards"><NotebookPen size={18} aria-hidden="true" />Flashcard</Link>
          <Link href="/app/grammar"><BookOpen size={18} aria-hidden="true" />Ngữ pháp</Link>
          <Link href="/app/reading"><BookOpen size={18} aria-hidden="true" />Luyện đọc</Link>
          <Link href="/app/listening"><Headphones size={18} aria-hidden="true" />Luyện nghe</Link>
          <Link href="/app/writing"><NotebookPen size={18} aria-hidden="true" />Luyện viết câu</Link>
          <Link href="/app/mistakes"><BookOpen size={18} aria-hidden="true" />Sổ tay lỗi sai</Link>
          <Link href="/app/exams"><BookOpen size={18} aria-hidden="true" />Kiểm tra mẫu</Link>
          <Link href="/app/ai"><Sparkles size={18} aria-hidden="true" />Gia sư AI</Link>
          <Link href="/app/speaking"><Mic size={18} aria-hidden="true" />Luyện nói</Link>
          {futureItems.map(({ label, icon: Icon }) => (
            <div className="nav-disabled" aria-disabled="true" key={label}>
              <Icon size={18} aria-hidden="true" /><span>{label}</span><small>Sắp tới</small>
            </div>
          ))}
          <Link href="/app/settings"><Settings size={18} aria-hidden="true" />Cài đặt</Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar" aria-hidden="true">{initial}</span>
            <span><strong>{name || email}</strong><small>{email}</small></span>
          </div>
          <SignOutControl />
        </div>
      </aside>

      <header className="app-mobile-header">
        <Link href="/app" className="brand-lockup"><BrandMark /><span>HanYu <strong>Master</strong></span></Link>
        <SignOutControl />
      </header>

      <nav className="app-mobile-nav" aria-label="Điều hướng chính">
        <Link href="/app"><Home size={19} aria-hidden="true" />Tổng quan</Link>
        <Link href="/app/roadmap"><Route size={19} aria-hidden="true" />Lộ trình</Link>
        <Link href="/app/vocabulary"><Layers size={19} aria-hidden="true" />Từ vựng</Link>
        <Link href="/app/flashcards"><NotebookPen size={19} aria-hidden="true" />Ôn tập</Link>
      </nav>
    </>
  );
}

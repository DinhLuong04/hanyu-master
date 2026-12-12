import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link href="/" className="brand-lockup"><BrandMark /><span>HanYu <strong>Master</strong></span></Link>
        <div className="auth-aside-copy">
          <p className="eyebrow">欢迎回来 · WELCOME BACK</p>
          <h1>Tiếp tục hành trình học của bạn.</h1>
          <p>Mỗi lần quay lại là thêm một bước gần hơn với mục tiêu tiếng Trung của bạn.</p>
        </div>
        <p className="auth-aside-foot">Học vững nền tảng, tiến xa hơn mỗi ngày.</p>
      </aside>
      <section className="auth-main" aria-labelledby="login-title">
        <Link href="/" className="auth-back">Về trang chủ</Link>
        <div className="auth-card">
          <h2 id="login-title">Chào mừng trở lại</h2>
          <p>Đăng nhập để tiếp tục bài học và giữ lại tiến độ của bạn.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}

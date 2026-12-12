import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = { title: "Tạo tài khoản" };

export default function RegisterPage() {
  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link href="/" className="brand-lockup"><BrandMark /><span>HanYu <strong>Master</strong></span></Link>
        <div className="auth-aside-copy">
          <p className="eyebrow">你的中文旅程 · YOUR CHINESE JOURNEY</p>
          <h1>Bắt đầu từ điều nhỏ nhất.</h1>
          <p>Tạo tài khoản để lưu lộ trình, mục tiêu và từng bước tiến bộ của riêng bạn.</p>
        </div>
        <p className="auth-aside-foot">Một nhịp học phù hợp. Một hành trình của riêng bạn.</p>
      </aside>
      <section className="auth-main" aria-labelledby="register-title">
        <Link href="/" className="auth-back">Về trang chủ</Link>
        <div className="auth-card">
          <h2 id="register-title">Tạo tài khoản</h2>
          <p>Đăng ký để bắt đầu xây dựng lộ trình học tiếng Trung.</p>
          <RegisterForm />
        </div>
      </section>
    </main>
  );
}

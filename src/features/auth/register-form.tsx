"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setPending(true);
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const payload: { message?: string } = await response.json();

      if (!response.ok) {
        setMessage(payload.message ?? "Chưa thể tạo tài khoản. Vui lòng kiểm tra lại thông tin.");
        return;
      }

      const result = await signIn("credentials", { email, password, redirect: false });
      if (!result || result.error) {
        setMessage("Tài khoản đã tạo. Hãy đăng nhập để tiếp tục.");
        router.replace("/login");
        return;
      }
      router.replace("/app");
      router.refresh();
    } catch {
      setMessage("Chưa thể kết nối để tạo tài khoản. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <Label htmlFor="name">Tên hiển thị</Label>
          <Input id="name" name="name" autoComplete="name" required minLength={2} maxLength={80} />
        </div>
        <div className="form-field">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
        </div>
        <div className="form-field">
          <Label htmlFor="password">Mật khẩu</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} />
        </div>
        <p className="form-hint">Dùng ít nhất 12 ký tự, tối đa 72 byte UTF-8. Mật khẩu được lưu dưới dạng mã băm.</p>
        <p className="form-message" role="status" aria-live="polite">{message}</p>
        <Button type="submit" disabled={pending}>{pending ? "Đang tạo tài khoản…" : "Tạo tài khoản"}</Button>
      </form>
      <p className="auth-switch">Đã có tài khoản? <Link href="/login">Đăng nhập</Link></p>
    </>
  );
}

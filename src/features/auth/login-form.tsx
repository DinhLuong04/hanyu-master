"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setPending(true);
    const formData = new FormData(event.currentTarget);

    try {
      const result = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
      });

      if (!result || result.error) {
        setMessage("Email hoặc mật khẩu chưa chính xác. Vui lòng thử lại.");
        return;
      }
      router.replace("/app");
      router.refresh();
    } catch {
      setMessage("Chưa thể đăng nhập lúc này. Vui lòng thử lại sau.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
        </div>
        <div className="form-field">
          <Label htmlFor="password">Mật khẩu</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required minLength={12} maxLength={128} />
        </div>
        <p className="form-message" role="status" aria-live="polite">{message}</p>
        <Button type="submit" disabled={pending}>{pending ? "Đang đăng nhập…" : "Đăng nhập"}</Button>
      </form>
      <p className="auth-switch">Chưa có tài khoản? <Link href="/register">Tạo tài khoản</Link></p>
    </>
  );
}

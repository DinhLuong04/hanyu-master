"use client";

import { useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AccountControls() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changing, setChanging] = useState(false);
  const [changeMessage, setChangeMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChanging(true);
    setChangeMessage("");
    try {
      const response = await fetch("/api/account/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) });
      const result: { message?: string } = await response.json();
      if (!response.ok) { setChangeMessage(result.message ?? "Chưa thể đổi mật khẩu."); return; }
      await signOut({ redirect: false }).catch(() => undefined);
      router.replace("/login");
      router.refresh();
    } catch { setChangeMessage("Chưa thể kết nối. Hãy thử lại."); }
    finally { setChanging(false); }
  }
  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password, confirmation }) });
      const result: { message?: string } = await response.json();
      if (!response.ok) { setMessage(result.message ?? "Chưa thể xóa tài khoản."); return; }
      await signOut({ redirect: false }).catch(() => undefined);
      router.replace("/");
      router.refresh();
    } catch { setMessage("Chưa thể kết nối. Hãy thử lại."); }
    finally { setPending(false); }
  }
  return <div className="account-controls"><section className="mistake-card"><h2>Xuất dữ liệu</h2><p>Tải hồ sơ, tiến độ, bài làm, lịch ôn tập và lịch sử học của bạn dưới dạng JSON.</p><Button asChild variant="outline"><a href="/api/account/export" download>Tải dữ liệu của tôi</a></Button></section><section className="mistake-card"><h2>Đổi mật khẩu</h2><p>Sau khi đổi, bạn sẽ đăng nhập lại trên các thiết bị. Mật khẩu mới cần ít nhất 12 ký tự và không quá 72 byte UTF-8.</p><form className="auth-form" onSubmit={changePassword}><div className="form-field"><Label htmlFor="change-current-password">Mật khẩu hiện tại để đổi</Label><Input id="change-current-password" type="password" autoComplete="current-password" required maxLength={128} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></div><div className="form-field"><Label htmlFor="change-new-password">Mật khẩu mới</Label><Input id="change-new-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></div><p role="status" className="form-message">{changeMessage}</p><Button type="submit" disabled={changing}>{changing ? "Đang đổi…" : "Đổi mật khẩu"}</Button></form></section><section className="mistake-card"><h2>Xóa tài khoản</h2><p>Tài khoản và dữ liệu học của bạn sẽ bị xóa. Hành động này không thể hoàn tác.</p><form className="auth-form" onSubmit={remove}><div className="form-field"><Label htmlFor="delete-password">Mật khẩu hiện tại</Label><Input id="delete-password" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} /></div><div className="form-field"><Label htmlFor="delete-confirmation">Nhập XÓA TÀI KHOẢN để xác nhận</Label><Input id="delete-confirmation" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></div><p role="status" className="form-message">{message}</p><Button type="submit" variant="destructive" disabled={pending || confirmation !== "XÓA TÀI KHOẢN"}>{pending ? "Đang xóa…" : "Xóa tài khoản và dữ liệu"}</Button></form></section></div>;
}

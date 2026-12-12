"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function StartExam({ slug }: { slug: string }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function start() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/exams/${encodeURIComponent(slug)}/start`, { method: "POST" });
      const data: { id?: string; message?: string } = await response.json();
      if (!response.ok || !data.id) { setMessage(data.message ?? "Chưa thể bắt đầu. Hãy thử lại."); return; }
      router.push(`/app/exams/${data.id}`);
    } catch { setMessage("Chưa thể kết nối. Hãy thử lại."); }
    finally { setPending(false); }
  }
  return <><Button type="button" disabled={pending} onClick={start}>{pending ? "Đang mở…" : "Bắt đầu hoặc tiếp tục"}</Button><p role="status">{message}</p></>;
}

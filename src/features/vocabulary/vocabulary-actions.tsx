"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function VocabularyActions({ id, favorite, inReview }: { id: string; favorite: boolean; inReview: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function update(action: "favorite" | "addReview") {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/vocabulary/${encodeURIComponent(id)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action === "favorite" ? { action, value: !favorite } : { action }) });
      if (!response.ok) { setMessage("Chưa thể lưu. Vui lòng thử lại."); return; }
      router.refresh();
    } catch { setMessage("Chưa thể kết nối. Vui lòng thử lại."); }
    finally { setPending(false); }
  }
  return <div className="word-actions"><Button variant="outline" type="button" disabled={pending} onClick={() => update("favorite")} aria-pressed={favorite}>{favorite ? "Đã yêu thích" : "Yêu thích"}</Button><Button variant="outline" type="button" disabled={pending || inReview} onClick={() => update("addReview")}>{inReview ? "Đã thêm ôn tập" : "Thêm vào ôn tập"}</Button><p role="status">{message}</p></div>;
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Rating } from "./schedule";

const ratings: [Rating, string][] = [["AGAIN", "Học lại"], ["HARD", "Khó"], ["GOOD", "Nhớ"], ["EASY", "Dễ"]];

export function FlashcardPlayer({ card }: { card: { id: string; revision: number; vocabulary: { simplified: string; pinyin: string; meaningVi: string } } }) {
  const router = useRouter();
  const [flipped, setFlipped] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(rating: Rating) {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/flashcards/${encodeURIComponent(card.id)}/review`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, revision: card.revision }) });
      if (!response.ok) { setMessage("Thẻ đã thay đổi hoặc chưa thể lưu. Hãy tải lại trang."); return; }
      router.refresh();
    } catch { setMessage("Chưa thể kết nối. Kết quả chưa được xác nhận."); }
    finally { setPending(false); }
  }
  return <section className="lesson-player flashcard"><p className="eyebrow">THẺ TỪ VỰNG MẪU</p><h2 lang="zh-Hans">{card.vocabulary.simplified}</h2>{flipped ? <><p>{card.vocabulary.pinyin}</p><strong>{card.vocabulary.meaningVi}</strong><p>Bạn nhớ từ này như thế nào?</p><div className="flashcard-ratings">{ratings.map(([rating, label]) => <Button key={rating} type="button" variant="outline" disabled={pending} onClick={() => submit(rating)}>{label}</Button>)}</div></> : <Button type="button" onClick={() => setFlipped(true)}>Xem nghĩa</Button>}<p role="status">{message}</p></section>;
}

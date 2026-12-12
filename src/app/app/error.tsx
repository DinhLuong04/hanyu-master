"use client";

import { Button } from "@/components/ui/button";

export default function LearningError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="error-state" role="alert">
      <p className="eyebrow">CÓ LỖI XẢY RA</p>
      <h2>Chưa tải được không gian học.</h2>
      <p>Tiến độ của bạn vẫn được giữ nguyên. Hãy thử tải lại trang.</p>
      <Button onClick={reset}>Thử lại</Button>
    </section>
  );
}

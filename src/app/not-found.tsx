import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <p className="eyebrow">404 · KHÔNG TÌM THẤY</p>
      <h1>Trang này chưa có trong lộ trình.</h1>
      <p>Đường dẫn có thể đã thay đổi hoặc chưa được triển khai.</p>
      <Link href="/" className={buttonVariants()}>Về trang chủ</Link>
    </main>
  );
}

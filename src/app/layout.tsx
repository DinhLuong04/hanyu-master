import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "HanYu Master — Học tiếng Trung theo lộ trình của bạn",
    template: "%s | HanYu Master",
  },
  description: "Học tiếng Trung từ nền tảng đến HSK 4 với lộ trình, bài học và phần ôn tập cá nhân hóa.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoodBox AI 情绪盲盒",
  description: "让 AI 接住你的情绪，开出一个此刻最懂你的人。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}

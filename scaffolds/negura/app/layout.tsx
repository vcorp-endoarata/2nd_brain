import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ねぐら — わかったフリをしない、AI の話し相手",
  description:
    "発達特性 (ADHD・自閉スペクトラム・トゥレット) や精神的な困りごとを持つ当事者のための、『わかる風』を返さない AI 話し相手 SaaS。",
  metadataBase: new URL("https://negura.v-corp.inc"),
  openGraph: {
    title: "ねぐら — わかったフリをしない、AI の話し相手",
    description:
      "発達特性 (ADHD・自閉スペクトラム・トゥレット) や精神的な困りごとを持つ当事者のための、『わかる風』を返さない AI 話し相手 SaaS。",
    url: "https://negura.v-corp.inc",
    siteName: "ねぐら",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ねぐら — わかったフリをしない、AI の話し相手",
    description:
      "発達特性 (ADHD・自閉スペクトラム・トゥレット) や精神的な困りごとを持つ当事者のための、『わかる風』を返さない AI 話し相手 SaaS。",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}

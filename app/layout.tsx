import type { Metadata } from "next";
import { DM_Sans, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const notoSinhala = Noto_Sans_Sinhala({
  variable: "--font-noto-sinhala",
  subsets: ["sinhala"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "Kavya — Kapruka AI Shopping Assistant",
  description:
    "Shop Kapruka gifts, cakes, flowers and more with Kavya — your AI concierge for Sri Lanka.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${notoSinhala.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}

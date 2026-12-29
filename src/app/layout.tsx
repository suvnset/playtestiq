import type { Metadata } from "next";
import { Anybody, Hanken_Grotesk, Martian_Mono } from "next/font/google";
import "./globals.css";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });
const mono = Martian_Mono({ subsets: ["latin"], variable: "--font-martian" });

// metadata controls the browser title and page description
export const metadata: Metadata = {
  title: { default: "PlaytestIQ", template: "%s | PlaytestIQ" },
  description:
    "Playtest analytics for indie games. See where players die, where they quit, and replay the run that shows why.",
};

// wraps every route in the app with shared html and body setup
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// loads the main sans font and exposes it as a css variable
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// loads the mono font and exposes it as a css variable
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// metadata controls the browser title and page description
export const metadata: Metadata = {
  title: "PlaytestIQ",
  description: "Game playtest analytics for indie teams.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

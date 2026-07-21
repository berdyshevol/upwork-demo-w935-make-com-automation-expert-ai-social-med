import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "PostPilot — AI Social Publishing Pipeline",
  description:
    "Detect approved media, generate SEO-optimized per-platform content with AI, review, approve, and hand off to a scheduling queue.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">
        <StoreProvider>
          <Header />
          <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}

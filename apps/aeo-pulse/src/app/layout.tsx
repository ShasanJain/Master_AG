import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "AEO-Pulse — AI Answer Engine & Technical SEO Auditor",
  description:
    "Audit extractability, citation worthiness, Schema.org JSON-LD depth, llms.txt, AI crawler rules, and technical SEO.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 py-8">{children}</main>
      </body>
    </html>
  );
}

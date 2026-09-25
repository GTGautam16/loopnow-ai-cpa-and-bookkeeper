import type { Metadata } from "next";
import "./globals.css";
import { LoopnowClientShell } from "@/components/loopnow/LoopnowClientShell";

export const metadata: Metadata = {
  title: "Loopnow CPA Copilot",
  description:
    "AI-powered Canadian bookkeeping and GST/HST compliance workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <LoopnowClientShell>{children}</LoopnowClientShell>
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
// Checked here so the app fails at once when a variable is missing.
import "@/lib/env";
import { AppShell } from "@/components/app-shell";
import { SessionGate } from "@/components/session-gate";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rolodesk",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Suspense fallback={null}>
          <SessionGate>
            <AppShell>{children}</AppShell>
          </SessionGate>
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}

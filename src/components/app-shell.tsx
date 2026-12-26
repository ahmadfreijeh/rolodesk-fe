"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SIGN_IN_PATH } from "@/lib/return-path";

/** Puts the sidebar next to every page except the sign-in page. */
export function AppShell({ children }: { children: ReactNode }) {
  if (usePathname() === SIGN_IN_PATH) return children;

  return (
    <div className="flex min-h-svh">
      <AppSidebar />
      <div className="min-w-0 flex-1 bg-background">{children}</div>
    </div>
  );
}

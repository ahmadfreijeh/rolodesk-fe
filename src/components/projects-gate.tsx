"use client";

import type { ReactNode } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { useUser } from "@/components/session-gate";
import { canViewProjects } from "@/lib/access";

/** Keeps the project pages, and their requests, from roles that can't see them. */
export function ProjectsGate({ children }: { children: ReactNode }) {
  const user = useUser();
  if (canViewProjects(user.role)) return children;

  return (
    <main className="p-6">
      {/* The same words as the server's 403. */}
      <ErrorAlert message="Not allowed" />
    </main>
  );
}

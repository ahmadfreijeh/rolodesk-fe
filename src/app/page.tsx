"use client";

import { useUser } from "@/components/session-gate";

// A plain home page (FE T005), until real screens exist.
export default function Home() {
  const user = useUser();

  return (
    <main className="flex flex-col gap-1 p-6">
      <h1 className="text-xl font-semibold">{user.name}</h1>
      <p className="text-muted-foreground">{user.role}</p>
    </main>
  );
}

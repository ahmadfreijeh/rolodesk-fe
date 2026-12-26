"use client";

import { useSignOut, useUser } from "@/components/session-gate";
import { Button } from "@/components/ui/button";

// A plain home page (FE T005), until real screens exist.
export default function Home() {
  const user = useUser();
  const signOut = useSignOut();

  return (
    <main className="flex flex-col gap-1 p-6">
      <h1 className="text-xl font-semibold">{user.name}</h1>
      <p className="text-muted-foreground">{user.role}</p>
      <Button variant="outline" className="mt-4 self-start" onClick={signOut}>
        Sign out
      </Button>
    </main>
  );
}

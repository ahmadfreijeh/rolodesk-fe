"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSignOut, useUser } from "@/components/session-gate";
import { Button } from "@/components/ui/button";
import { canViewProjects } from "@/lib/access";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/experts", label: "Experts" },
  { href: "/projects", label: "Projects" },
] as const;

/** Active by section: /projects/123 counts as Projects. Home only on "/". */
function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The left sidebar on every signed-in page (FE T007). */
export function AppSidebar() {
  const pathname = usePathname();
  const user = useUser();
  const signOut = useSignOut();
  const links = LINKS.filter(
    ({ href }) => href !== "/projects" || canViewProjects(user.role),
  );

  return (
    <aside className="flex w-56 shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4 text-sidebar-foreground">
      <p className="text-base font-semibold">Rolodesk</p>
      <nav aria-label="Main">
        <ul className="flex flex-col gap-1">
          {links.map(({ href, label }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-control items-center rounded-md px-2 text-sm font-medium hover:bg-sidebar-accent",
                    active && "text-sidebar-primary",
                  )}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto flex flex-col gap-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium">{user.name}</span>
          <span className="text-xs text-muted-foreground">{user.role}</span>
        </div>
        <Button variant="outline" className="self-start" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </aside>
  );
}

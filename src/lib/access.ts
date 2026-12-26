import type { AuthUser } from "@/api/auth-api";

/** COs view experts and record compliance. They don't see projects. */
export function canViewProjects(role: AuthUser["role"]): boolean {
  return role !== "CO";
}

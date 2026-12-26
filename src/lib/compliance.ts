import type { Compliance } from "@/api/experts-api";
import { todayUtc } from "./format";

// Expiring soon (PRD 05): complete today, but expires within the next 30 days.
// The API doesn't send the flag yet, so it's worked out here from the terms
// date, the same way the backend works out the anniversary (Ahmad, 2026-12-26).
const EXPIRING_WITHIN_DAYS = 30;

function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

/** Same as the backend's addOneYear: 2024-02-29 → 2025-03-01. */
function addOneYear(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year + 1, month - 1, day))
    .toISOString()
    .slice(0, 10);
}

export function isExpiringSoon(
  { status, termsSignedAt }: Compliance,
  today: string = todayUtc(),
): boolean {
  if (status !== "complete" || !termsSignedAt) return false;
  // Compliance stops being complete on the anniversary.
  return addOneYear(termsSignedAt) <= addDays(today, EXPIRING_WITHIN_DAYS);
}

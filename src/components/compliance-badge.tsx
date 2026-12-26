import { StatusBadge } from "@/components/status-badge";
import { isExpiringSoon } from "@/lib/compliance";
import type { Compliance } from "@/api/experts-api";

/**
 * Complete is green, Not complete is red, and Expiring soon is amber, shown
 * next to Complete (status.md).
 */
export function ComplianceBadge({ compliance }: { compliance: Compliance }) {
  if (compliance.status !== "complete") {
    return <StatusBadge tone="danger">Not complete</StatusBadge>;
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <StatusBadge tone="success">Complete</StatusBadge>
      {isExpiringSoon(compliance) && (
        <StatusBadge tone="warning">Expiring soon</StatusBadge>
      )}
    </span>
  );
}

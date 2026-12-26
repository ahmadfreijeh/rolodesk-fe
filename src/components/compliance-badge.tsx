import { StatusBadge } from "@/components/status-badge";
import type { ComplianceStatus } from "@/lib/experts-api";

/** Complete is green, Not complete is red (status.md). */
export function ComplianceBadge({ status }: { status: ComplianceStatus }) {
  return status === "complete" ? (
    <StatusBadge tone="success">Complete</StatusBadge>
  ) : (
    <StatusBadge tone="danger">Not complete</StatusBadge>
  );
}

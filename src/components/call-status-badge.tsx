import { StatusBadge, type StatusTone } from "@/components/status-badge";
import type { CallStatus } from "@/api/projects-api";

// status.md, Call status: Completed is green, the rest gray.
const BADGES: Record<CallStatus, { label: string; tone: StatusTone }> = {
  PendingOverride: { label: "Pending override", tone: "neutral" },
  Scheduled: { label: "Scheduled", tone: "neutral" },
  Completed: { label: "Completed", tone: "success" },
  Void: { label: "Void", tone: "neutral" },
};

export function CallStatusBadge({ status }: { status: CallStatus }) {
  const { label, tone } = BADGES[status];
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

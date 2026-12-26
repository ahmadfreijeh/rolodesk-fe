import { StatusBadge } from "@/components/status-badge";
import type { Project } from "@/api/projects-api";

type ProjectStatusBadgeProps = Pick<Project, "status" | "overBudget">;

/**
 * Open is green and Closed is gray. Over budget is red, shown next to the
 * status, not instead of it (status.md).
 */
export function ProjectStatusBadge({
  status,
  overBudget,
}: ProjectStatusBadgeProps) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <StatusBadge tone={status === "Open" ? "success" : "neutral"}>
        {status}
      </StatusBadge>
      {overBudget && <StatusBadge tone="danger">Over budget</StatusBadge>}
    </span>
  );
}

import { StatusBadge, type StatusTone } from "@/components/status-badge";
import type { PipelineStage } from "@/api/projects-api";

// status.md, Pipeline stages: Completed is green, Rejected is red, the rest gray.
const TONES: Partial<Record<PipelineStage, StatusTone>> = {
  Completed: "success",
  Rejected: "danger",
};

export function StageBadge({ stage }: { stage: PipelineStage }) {
  return <StatusBadge tone={TONES[stage] ?? "neutral"}>{stage}</StatusBadge>;
}

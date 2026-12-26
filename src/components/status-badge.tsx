import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The four status colours in status.md. */
export type StatusTone = "neutral" | "success" | "warning" | "danger";

const TONES: Record<StatusTone, string> = {
  neutral: "bg-neutral-subtle text-neutral border-neutral-border",
  success: "bg-success-subtle text-success border-success-border",
  warning: "bg-warning-subtle text-warning border-warning-border",
  danger: "bg-danger-subtle text-danger border-danger-border",
};

type StatusBadgeProps = {
  tone: StatusTone;
  /** Always a word: never colour alone. */
  children: ReactNode;
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-sm border px-1.5 text-xs font-medium",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

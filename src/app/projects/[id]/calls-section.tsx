"use client";

import { useState } from "react";
import { useUser } from "@/components/session-gate";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { ProjectDetails } from "@/api/projects-api";
import { formatCredits } from "@/lib/format";
import { CallsTable, type EntryWithCall } from "./calls-table";
import { CompleteCallDialog } from "./complete-call-dialog";

type CallsSectionProps = {
  project: ProjectDetails;
  /** Reloads the project after a change. */
  onChanged: () => void;
};

/**
 * The project's calls, with the budget used above them (FE T014). An RA can
 * complete a booked call on an Open project (FE T016).
 */
export function CallsSection({ project, onChanged }: CallsSectionProps) {
  const user = useUser();
  // The server checks too: only RAs complete calls, and only on Open projects.
  const canAct = user.role === "RA" && project.status === "Open";
  const [completing, setCompleting] = useState<EntryWithCall | null>(null);
  const { creditsUsed, callBudgetCredits, overBudget } = project;

  function renderActions(entry: EntryWithCall) {
    if (entry.call.status !== "Scheduled") return null;
    return (
      <Button variant="ghost" size="sm" onClick={() => setCompleting(entry)}>
        Complete call
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {project.status === "Closed" && (
        <p className="text-muted-foreground">This project is closed.</p>
      )}
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="tabular-nums">
            Budget used: {formatCredits(creditsUsed)} /{" "}
            {formatCredits(callBudgetCredits)} credits
          </p>
          {overBudget && <StatusBadge tone="danger">Over budget</StatusBadge>}
        </div>
        <p className="text-xs text-muted-foreground">
          Used includes booked calls, at their planned length.
        </p>
      </div>
      <CallsTable
        entries={project.pipeline}
        renderActions={canAct ? renderActions : undefined}
      />
      {completing && (
        <CompleteCallDialog
          key={completing.id}
          projectId={project.id}
          entry={completing}
          onClose={() => setCompleting(null)}
          onCompleted={onChanged}
        />
      )}
    </div>
  );
}

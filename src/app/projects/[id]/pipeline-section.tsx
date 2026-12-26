"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ErrorAlert } from "@/components/error-alert";
import { useUser } from "@/components/session-gate";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/api/api-error";
import {
  moveStage,
  type PipelineEntry,
  type PipelineStage,
  type ProjectDetails,
} from "@/api/projects-api";
import { AddExpertDialog } from "./add-expert-dialog";
import { BookCallDialog } from "./book-call-dialog";
import { LeaveProjectDialog, type LeaveStage } from "./leave-project-dialog";
import { PipelineTable } from "./pipeline-table";

type ForwardStage = "Screened" | "Proposed" | "Selected";

// RAs move experts by hand up to Selected. Calls set Scheduled and Completed.
const NEXT_STAGE: Partial<Record<PipelineStage, ForwardStage>> = {
  Sourced: "Screened",
  Screened: "Proposed",
  Proposed: "Selected",
};

const FINAL_STAGES: PipelineStage[] = ["Rejected", "Withdrawn"];

type PipelineSectionProps = {
  project: ProjectDetails;
  /** Reloads the project after a change. */
  onChanged: () => void;
};

/** The pipeline table, with the RA's actions on an Open project (FE T013, FE T015). */
export function PipelineSection({ project, onChanged }: PipelineSectionProps) {
  const user = useUser();
  const isOpen = project.status === "Open";
  // The server checks too: only RAs move experts, and only on Open projects.
  const canAct = user.role === "RA" && isOpen;

  const [moveError, setMoveError] = useState<ApiError | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [booking, setBooking] = useState<PipelineEntry | null>(null);
  const [leaving, setLeaving] = useState<{
    entry: PipelineEntry;
    stage: LeaveStage;
  } | null>(null);

  async function moveForward(entry: PipelineEntry, stage: ForwardStage) {
    setMoveError(null);
    setMovingId(entry.id);
    try {
      await moveStage(project.id, entry.id, { stage });
      onChanged();
      toast(`Moved to ${stage}.`);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setMoveError(error);
    } finally {
      setMovingId(null);
    }
  }

  function renderActions(entry: PipelineEntry) {
    if (FINAL_STAGES.includes(entry.stage)) return null;
    const next = NEXT_STAGE[entry.stage];
    const busy = movingId === entry.id;
    return (
      <div className="flex justify-end gap-1">
        {next && (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => moveForward(entry, next)}
          >
            Move to {next}
          </Button>
        )}
        {entry.stage === "Selected" && (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => setBooking(entry)}
          >
            Book call
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => setLeaving({ entry, stage: "Rejected" })}
        >
          Reject
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => setLeaving({ entry, stage: "Withdrawn" })}
        >
          Withdraw
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {!isOpen && (
        <p className="text-muted-foreground">This project is closed.</p>
      )}
      {canAct && (
        <div>
          <AddExpertDialog
            projectId={project.id}
            expertIdsOnProject={project.pipeline.map(
              (entry) => entry.expert.id,
            )}
            onAdded={onChanged}
          />
        </div>
      )}
      {moveError && (
        <ErrorAlert
          message={moveError.message}
          requestId={moveError.requestId}
        />
      )}
      <PipelineTable
        entries={project.pipeline}
        renderActions={canAct ? renderActions : undefined}
      />
      {booking && (
        <BookCallDialog
          key={booking.id}
          projectId={project.id}
          entry={booking}
          onClose={() => setBooking(null)}
          onBooked={onChanged}
        />
      )}
      {leaving && (
        <LeaveProjectDialog
          key={`${leaving.entry.id}:${leaving.stage}`}
          projectId={project.id}
          entry={leaving.entry}
          stage={leaving.stage}
          onClose={() => setLeaving(null)}
          onLeft={onChanged}
        />
      )}
    </div>
  );
}

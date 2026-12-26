"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/api/api-error";
import { moveStage, type PipelineEntry } from "@/api/projects-api";

export type LeaveStage = "Rejected" | "Withdrawn";

// The button and title verb, and the toast, for each stage.
const COPY: Record<LeaveStage, { verb: string; toast: string }> = {
  Rejected: { verb: "Reject", toast: "Expert rejected." },
  Withdrawn: { verb: "Withdraw", toast: "Expert withdrawn." },
};

const schema = z.object({
  reason: z.string().trim().min(1, "Enter a reason"),
});

type FormValues = z.infer<typeof schema>;

type LeaveProjectDialogProps = {
  projectId: string;
  entry: PipelineEntry;
  stage: LeaveStage;
  onClose: () => void;
  /** Reloads the project after the move. */
  onLeft: () => void;
};

/** An RA rejects or withdraws an expert, with a reason (FE T013). */
export function LeaveProjectDialog({
  projectId,
  entry,
  stage,
  onClose,
  onLeft,
}: LeaveProjectDialogProps) {
  const { verb } = COPY[stage];
  const [failure, setFailure] = useState<ApiError | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: "" },
  });

  async function onValid({ reason }: FormValues) {
    setFailure(null);
    try {
      await moveStage(projectId, entry.id, { stage, reason });
      onLeft();
      onClose();
      toast(COPY[stage].toast);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      const issue = error.issues?.find((item) => item.path === "reason");
      if (issue) {
        setError("reason", { message: issue.message });
      } else {
        setFailure(error);
      }
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {verb} {entry.expert.name}
          </DialogTitle>
        </DialogHeader>
        <form
          noValidate
          onSubmit={handleSubmit(onValid, () => setFailure(null))}
          className="flex flex-col gap-4"
        >
          {failure && (
            <ErrorAlert
              message={failure.message}
              requestId={failure.requestId}
            />
          )}
          {entry.call?.status === "Scheduled" && (
            <p>The booked call will become Void. This can&apos;t be undone.</p>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="leave-reason">Reason</Label>
            <Textarea
              id="leave-reason"
              required
              aria-invalid={!!errors.reason}
              aria-describedby={errors.reason && "leave-reason-error"}
              {...register("reason")}
            />
            {errors.reason && (
              <p id="leave-reason-error" className="text-xs text-danger">
                {errors.reason.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {verb}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

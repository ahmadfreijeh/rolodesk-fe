"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ErrorAlert } from "@/components/error-alert";
import { useUser } from "@/components/session-gate";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/api/api-error";
import { bookCall, type PipelineEntry } from "@/api/projects-api";
import { callMinutesField } from "@/lib/call-minutes";
import { zonedTimeToUtc } from "@/lib/time-zone";

/** The form's rules. The date and time are on the clock of `timeZone`. */
function bookCallSchema(timeZone: string) {
  return z
    .object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a date"),
      time: z.string().min(1, "Enter a start time"),
      plannedMinutes: callMinutesField("Enter the planned length"),
    })
    .superRefine(({ date, time }, context) => {
      // Zod runs this even when a field above has failed. Those show their own
      // error, and there's no start time to check yet.
      if (Number.isNaN(Date.parse(`${date}T${time}:00Z`))) return;
      const startsAt = zonedTimeToUtc(date, time, timeZone);
      if (startsAt === null) {
        context.addIssue({
          code: "custom",
          path: ["time"],
          message: "This time doesn't exist on that day (clocks change).",
        });
      } else if (Date.parse(startsAt) <= Date.now()) {
        context.addIssue({
          code: "custom",
          path: ["time"],
          message: "The start must be in the future",
        });
      }
    });
}

type FormValues = z.infer<ReturnType<typeof bookCallSchema>>;

type BookCallDialogProps = {
  projectId: string;
  entry: PipelineEntry;
  onClose: () => void;
  /** Reloads the project after the booking. */
  onBooked: () => void;
};

/** An RA books the call for a Selected expert (FE T015). */
export function BookCallDialog({
  projectId,
  entry,
  onClose,
  onBooked,
}: BookCallDialogProps) {
  const { timeZone } = useUser();
  const [failure, setFailure] = useState<ApiError | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(bookCallSchema(timeZone)),
    defaultValues: { date: "", time: "", plannedMinutes: "" },
  });

  function showError(error: ApiError) {
    let shownOnField = false;
    for (const { path, message } of error.issues ?? []) {
      if (path === "startsAt") {
        setError("time", { message });
        shownOnField = true;
      } else if (path === "plannedMinutes") {
        setError("plannedMinutes", { message });
        shownOnField = true;
      }
    }
    if (!shownOnField) setFailure(error);
  }

  async function onValid({ date, time, plannedMinutes }: FormValues) {
    setFailure(null);
    const startsAt = zonedTimeToUtc(date, time, timeZone);
    // The schema has already turned away times that don't exist.
    if (startsAt === null) return;
    try {
      await bookCall(projectId, entry.id, {
        startsAt,
        plannedMinutes: Number(plannedMinutes),
      });
      onBooked();
      onClose();
      toast("Call booked.");
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      showError(error);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Book call with {entry.expert.name}</DialogTitle>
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="call-date">Date</Label>
              <Input
                id="call-date"
                type="date"
                required
                aria-invalid={!!errors.date}
                aria-describedby={errors.date && "call-date-error"}
                {...register("date")}
              />
              {errors.date && (
                <p id="call-date-error" className="text-xs text-danger">
                  {errors.date.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="call-time">Start time</Label>
              <Input
                id="call-time"
                type="time"
                required
                aria-invalid={!!errors.time}
                aria-describedby={
                  errors.time
                    ? "call-time-zone call-time-error"
                    : "call-time-zone"
                }
                {...register("time")}
              />
              <p id="call-time-zone" className="text-xs text-muted-foreground">
                {timeZone}
              </p>
              {errors.time && (
                <p id="call-time-error" className="text-xs text-danger">
                  {errors.time.message}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="call-planned">Planned length (minutes)</Label>
            <Input
              id="call-planned"
              type="number"
              min={1}
              max={480}
              step={1}
              required
              aria-invalid={!!errors.plannedMinutes}
              aria-describedby={errors.plannedMinutes && "call-planned-error"}
              {...register("plannedMinutes")}
            />
            {errors.plannedMinutes && (
              <p id="call-planned-error" className="text-xs text-danger">
                {errors.plannedMinutes.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              Book call
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

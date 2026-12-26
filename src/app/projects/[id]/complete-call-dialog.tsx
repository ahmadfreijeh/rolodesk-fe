"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/api/api-error";
import { completeCall, type Call } from "@/api/projects-api";
import { callMinutesField } from "@/lib/call-minutes";
import { formatCredits, formatMinutes, formatMoney } from "@/lib/format";
import type { EntryWithCall } from "./calls-table";

const schema = z.object({
  actualMinutes: callMinutesField("Enter the actual length"),
});

type FormValues = z.infer<typeof schema>;

type CompleteCallDialogProps = {
  projectId: string;
  entry: EntryWithCall;
  onClose: () => void;
  /** Reloads the project after the call is completed. */
  onCompleted: () => void;
};

/** An RA completes a booked call, then sees its amounts (FE T016). */
export function CompleteCallDialog({
  projectId,
  entry,
  onClose,
  onCompleted,
}: CompleteCallDialogProps) {
  // Kept here, so the result stays open once the row is no longer Scheduled.
  const [completed, setCompleted] = useState<Call | null>(null);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {completed
              ? "Call completed"
              : `Complete call with ${entry.expert.name}`}
          </DialogTitle>
        </DialogHeader>
        {completed ? (
          <CompletedCall call={completed} onClose={onClose} />
        ) : (
          <CompleteCallForm
            projectId={projectId}
            entry={entry}
            onCancel={onClose}
            onCompleted={(call) => {
              setCompleted(call);
              onCompleted();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

type CompleteCallFormProps = {
  projectId: string;
  entry: EntryWithCall;
  onCancel: () => void;
  onCompleted: (call: Call) => void;
};

function CompleteCallForm({
  projectId,
  entry,
  onCancel,
  onCompleted,
}: CompleteCallFormProps) {
  const [failure, setFailure] = useState<ApiError | null>(null);
  const [notStarted] = useState(
    () => Date.parse(entry.call.startsAt) > Date.now(),
  );
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { actualMinutes: "" },
  });

  async function onValid({ actualMinutes }: FormValues) {
    setFailure(null);
    try {
      onCompleted(
        await completeCall(projectId, entry.id, Number(actualMinutes)),
      );
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      const issue = error.issues?.find((item) => item.path === "actualMinutes");
      if (issue) {
        setError("actualMinutes", { message: issue.message });
      } else {
        setFailure(error);
      }
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onValid, () => setFailure(null))}
      className="flex flex-col gap-4"
    >
      {failure && (
        <ErrorAlert message={failure.message} requestId={failure.requestId} />
      )}
      <div className="flex flex-col gap-1">
        <p className="tabular-nums">
          Planned length: {formatMinutes(entry.call.plannedMinutes)}
        </p>
        {notStarted && <p>This call hasn&apos;t started yet.</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="call-actual">Actual length (minutes)</Label>
        <Input
          id="call-actual"
          type="number"
          min={1}
          max={480}
          step={1}
          required
          aria-invalid={!!errors.actualMinutes}
          aria-describedby={errors.actualMinutes && "call-actual-error"}
          {...register("actualMinutes")}
        />
        {errors.actualMinutes && (
          <p id="call-actual-error" className="text-xs text-danger">
            {errors.actualMinutes.message}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          Complete call
        </Button>
      </DialogFooter>
    </form>
  );
}

/** The amounts the server worked out. */
function CompletedCall({ call, onClose }: { call: Call; onClose: () => void }) {
  const { actualMinutes, billableMinutes, fee, credits } = call;
  const rows = [
    {
      label: "Actual length",
      value: actualMinutes === null ? "—" : formatMinutes(actualMinutes),
    },
    {
      label: "Billable time",
      value: billableMinutes === null ? "—" : formatMinutes(billableMinutes),
    },
    {
      label: "Expert fee",
      value: fee ? formatMoney(fee.amount, fee.currency) : "—",
    },
    {
      label: "Credits",
      value: credits === null ? "—" : formatCredits(credits),
    },
  ];
  return (
    <>
      <dl className="flex flex-col gap-2">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <DialogFooter>
        <Button autoFocus onClick={onClose}>
          Done
        </Button>
      </DialogFooter>
    </>
  );
}

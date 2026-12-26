"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, type DefaultValues } from "react-hook-form";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ApiError } from "@/api/api-error";
import { recordCompliance, type Expert } from "@/api/experts-api";
import { todayUtc } from "@/lib/format";

const schema = z.object({
  termsSignedAt: z
    .string()
    .min(1, "Enter the date the terms were signed")
    .refine((date) => date <= todayUtc(), "Can't be in the future"),
  conflictCheck: z.enum(["passed", "not_passed"], {
    error: "Pick the conflict check result",
  }),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

function currentValues(expert: Expert): DefaultValues<FormInput> {
  const { termsSignedAt, conflictCheckPassed } = expert.compliance;
  return {
    termsSignedAt: termsSignedAt ?? "",
    conflictCheck:
      conflictCheckPassed === null
        ? undefined
        : conflictCheckPassed
          ? "passed"
          : "not_passed",
  };
}

type Props = {
  expert: Expert;
  onRecorded: (expert: Expert) => void;
};

/** A CO records the terms date and conflict check (FE T010). */
export function RecordComplianceDialog({ expert, onRecorded }: Props) {
  const [open, setOpen] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: currentValues(expert),
  });

  function changeOpen(next: boolean) {
    if (next) {
      // Start from the values on record each time it opens.
      reset(currentValues(expert));
      setFailure(null);
    }
    setOpen(next);
  }

  function showError(error: ApiError) {
    let shownOnField = false;
    for (const { path, message } of error.issues ?? []) {
      if (path === "termsSignedAt") {
        setError("termsSignedAt", { message });
        shownOnField = true;
      } else if (path === "conflictCheckPassed") {
        setError("conflictCheck", { message });
        shownOnField = true;
      }
    }
    if (!shownOnField) setFailure(error);
  }

  async function onValid(values: FormValues) {
    setFailure(null);
    try {
      const updated = await recordCompliance(expert.id, {
        termsSignedAt: values.termsSignedAt,
        conflictCheckPassed: values.conflictCheck === "passed",
      });
      onRecorded(updated);
      setOpen(false);
      toast("Compliance recorded.");
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      showError(error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Record compliance</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record compliance</DialogTitle>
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

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="termsSignedAt">Terms signed on</Label>
            <Input
              id="termsSignedAt"
              type="date"
              max={todayUtc()}
              required
              aria-invalid={!!errors.termsSignedAt}
              aria-describedby={errors.termsSignedAt && "termsSignedAt-error"}
              {...register("termsSignedAt")}
            />
            {errors.termsSignedAt && (
              <p id="termsSignedAt-error" className="text-xs text-danger">
                {errors.termsSignedAt.message}
              </p>
            )}
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-medium">
              Conflict check
            </legend>
            <Controller
              control={control}
              name="conflictCheck"
              render={({ field }) => (
                <RadioGroup
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                  aria-invalid={!!errors.conflictCheck}
                  aria-describedby={
                    errors.conflictCheck && "conflictCheck-error"
                  }
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="passed" id="check-passed" />
                    <Label htmlFor="check-passed">Passed</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="not_passed" id="check-not-passed" />
                    <Label htmlFor="check-not-passed">Not passed</Label>
                  </div>
                </RadioGroup>
              )}
            />
            {errors.conflictCheck && (
              <p id="conflictCheck-error" className="text-xs text-danger">
                {errors.conflictCheck.message}
              </p>
            )}
          </fieldset>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

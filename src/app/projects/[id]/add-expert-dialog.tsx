"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ComplianceBadge } from "@/components/compliance-badge";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { ApiError, toApiError } from "@/api/api-error";
import { listExperts, type ExpertListItem } from "@/api/experts-api";
import { addPipelineEntry } from "@/api/projects-api";

const DEBOUNCE_MS = 300;
const RESULTS = 20;

type Search =
  | { name: string; items: ExpertListItem[]; error?: undefined }
  | { name: string; items?: undefined; error: ApiError };

type AddExpertDialogProps = {
  projectId: string;
  /** Experts already on the pipeline: they show "On project". */
  expertIdsOnProject: string[];
  /** Reloads the project after an add. */
  onAdded: () => void;
};

/** An RA searches experts by name and adds them at Sourced (FE T013). */
export function AddExpertDialog({
  projectId,
  expertIdsOnProject,
  onAdded,
}: AddExpertDialogProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [name, setName] = useState("");
  const [search, setSearch] = useState<Search>();
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addError, setAddError] = useState<ApiError | null>(null);
  const pushName = useDebouncedCallback(
    (value: string) => setName(value.trim()),
    DEBOUNCE_MS,
  );

  // Each new name cancels the request for the older one.
  useEffect(() => {
    if (!name) return;
    const controller = new AbortController();
    listExperts(
      { page: 1, pageSize: RESULTS, filters: { name } },
      controller.signal,
    ).then(
      (page) => {
        if (!controller.signal.aborted) setSearch({ name, items: page.items });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setSearch({
          name,
          error: error instanceof ApiError ? error : toApiError(error),
        });
      },
    );
    return () => controller.abort();
  }, [name]);

  function changeOpen(next: boolean) {
    if (next) {
      // Start a fresh search each time it opens.
      setDraft("");
      setName("");
      setSearch(undefined);
      setAddError(null);
    }
    setOpen(next);
  }

  async function add(expert: ExpertListItem) {
    setAddError(null);
    setAddingId(expert.id);
    try {
      await addPipelineEntry(projectId, expert.id);
      onAdded();
      setOpen(false);
      toast("Expert added.");
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setAddError(error);
    } finally {
      setAddingId(null);
    }
  }

  const current = search?.name === name ? search : undefined;
  const failure = addError ?? current?.error;

  let body;
  if (!name) {
    body = <p className="text-muted-foreground">Type a name to search.</p>;
  } else if (!current) {
    body = <p className="text-muted-foreground">Loading…</p>;
  } else if (current.items && current.items.length === 0) {
    body = <p className="text-muted-foreground">No experts match this name.</p>;
  } else if (current.items) {
    body = (
      <ul className="divide-y rounded-lg border">
        {current.items.map((expert) => (
          <li
            key={expert.id}
            className="flex items-center justify-between gap-4 px-3 py-2"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-medium">{expert.name}</span>
              <span className="text-muted-foreground">
                {expert.currentRoles.length === 0
                  ? "—"
                  : expert.currentRoles
                      .map((role) => `${role.jobTitle}, ${role.company.name}`)
                      .join("; ")}
              </span>
              <div>
                <ComplianceBadge compliance={expert.compliance} />
              </div>
            </div>
            {expertIdsOnProject.includes(expert.id) ? (
              <span className="shrink-0 text-muted-foreground">On project</span>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0"
                disabled={addingId !== null}
                onClick={() => add(expert)}
              >
                Add
              </Button>
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button>Add expert</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add expert</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-expert-name">Name</Label>
            <Input
              id="add-expert-name"
              type="search"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                pushName(event.target.value);
              }}
            />
          </div>
          {failure && (
            <ErrorAlert
              message={failure.message}
              requestId={failure.requestId}
            />
          )}
          <div className="max-h-96 overflow-y-auto">{body}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

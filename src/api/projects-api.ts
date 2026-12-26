import { apiClient } from "./api-client";
import type { Company, ComplianceStatus } from "./experts-api";
import type { ListQuery, Paged } from "@/lib/paging";

// Shapes from the backend API file (openapi.json).

export type ClientAccountType = "consulting" | "fund" | "corporate";

export type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export type ProjectStatus = "Open" | "Closed";

export type Project = {
  id: string;
  account: { id: string; name: string; type: ClientAccountType };
  mainContact: Contact;
  /** The PM who owns the project. */
  owner: { id: string; name: string };
  brief: string;
  /** Up to 2 decimals, such as 12.5. */
  callBudgetCredits: number;
  /** Completed calls (actual length) plus Scheduled calls (planned length). */
  creditsUsed: number;
  /** True when creditsUsed is more than callBudgetCredits. */
  overBudget: boolean;
  status: ProjectStatus;
  /** By company name, A to Z. */
  restrictedCompanies: Company[];
  createdAt: string;
  updatedAt: string;
};

/** `GET /projects`: newest first. The only filter is `status`. */
export async function listProjects(
  query: ListQuery,
  signal?: AbortSignal,
): Promise<Paged<Project>> {
  const { data } = await apiClient.get<Paged<Project>>("/projects", {
    params: { ...query.filters, page: query.page, pageSize: query.pageSize },
    signal,
  });
  return data;
}

export type PipelineStage =
  | "Sourced"
  | "Screened"
  | "Proposed"
  | "Selected"
  | "Scheduled"
  | "Completed"
  | "Rejected"
  | "Withdrawn";

type UserRef = { id: string; name: string };

export type CallStatus = "PendingOverride" | "Scheduled" | "Completed" | "Void";

export type Call = {
  id: string;
  status: CallStatus;
  /** UTC. Shown in the user's time zone. */
  startsAt: string;
  plannedMinutes: number;
  /** Set when the call is completed. */
  actualMinutes: number | null;
  billableMinutes: number | null;
  credits: number | null;
  fee: { amount: number; currency: string } | null;
  bookedBy: UserRef;
  completedBy: UserRef | null;
  completedAt: string | null;
};

export type PipelineEntry = {
  id: string;
  expert: { id: string; name: string; complianceStatus: ComplianceStatus };
  stage: PipelineStage;
  /** Set for Rejected and Withdrawn. Null otherwise. */
  reason: string | null;
  /** When the entry last changed stage. */
  movedAt: string;
  /** Null if no call is booked. */
  call: Call | null;
};

export type ProjectDetails = Project & {
  /** Every entry, in the order they were added. */
  pipeline: PipelineEntry[];
};

/** `GET /projects/{id}`: the project with its pipeline. */
export async function getProject(
  id: string,
  signal?: AbortSignal,
): Promise<ProjectDetails> {
  const { data } = await apiClient.get<ProjectDetails>(
    `/projects/${encodeURIComponent(id)}`,
    { signal },
  );
  return data;
}

/** `POST /projects/{id}/pipeline-entries`: RA only. Adds the expert at Sourced. */
export async function addPipelineEntry(
  projectId: string,
  expertId: string,
): Promise<PipelineEntry> {
  const { data } = await apiClient.post<PipelineEntry>(
    `/projects/${encodeURIComponent(projectId)}/pipeline-entries`,
    { expertId },
  );
  return data;
}

export type MoveStageInput =
  | { stage: "Screened" | "Proposed" | "Selected" }
  | { stage: "Rejected" | "Withdrawn"; reason: string };

/** `PATCH /projects/{id}/pipeline-entries/{entryId}/stage`: RA only. */
export async function moveStage(
  projectId: string,
  entryId: string,
  input: MoveStageInput,
): Promise<PipelineEntry> {
  const { data } = await apiClient.patch<PipelineEntry>(
    `/projects/${encodeURIComponent(projectId)}/pipeline-entries/${encodeURIComponent(entryId)}/stage`,
    input,
  );
  return data;
}

export type BookCallInput = {
  /** UTC, ISO 8601 ending in Z. Must be in the future. */
  startsAt: string;
  /** Whole minutes, 1 to 480. */
  plannedMinutes: number;
};

/** `POST /projects/{id}/pipeline-entries/{entryId}/call`: RA only. Moves the expert to Scheduled. */
export async function bookCall(
  projectId: string,
  entryId: string,
  input: BookCallInput,
): Promise<Call> {
  const { data } = await apiClient.post<Call>(
    `/projects/${encodeURIComponent(projectId)}/pipeline-entries/${encodeURIComponent(entryId)}/call`,
    input,
  );
  return data;
}

/** `PATCH /projects/{id}/pipeline-entries/{entryId}/call/complete`: RA only. Final. Moves the expert to Completed. */
export async function completeCall(
  projectId: string,
  entryId: string,
  /** Whole minutes, 1 to 480. */
  actualMinutes: number,
): Promise<Call> {
  const { data } = await apiClient.patch<Call>(
    `/projects/${encodeURIComponent(projectId)}/pipeline-entries/${encodeURIComponent(entryId)}/call/complete`,
    { actualMinutes },
  );
  return data;
}

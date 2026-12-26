import { apiClient } from "./api-client";
import type { ListQuery, Paged } from "@/lib/paging";

// Shapes from the backend API file (openapi.json).

export type Sector = {
  id: number;
  name: string;
  slug: string;
};

export type Company = {
  id: number;
  name: string;
  slug: string;
};

export type Employment = {
  id: string;
  company: Company;
  jobTitle: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD, or null when the role is current. */
  endDate: string | null;
  current: boolean;
};

export type ComplianceStatus = "complete" | "not_complete";

export type Compliance = {
  /** YYYY-MM-DD. Null until a CO records it. */
  termsSignedAt: string | null;
  /** Null until a CO records it. */
  conflictCheckPassed: boolean | null;
  status: ComplianceStatus;
};

export type ExpertListItem = {
  id: string;
  name: string;
  country: string;
  sectors: Sector[];
  /** Roles with no end date. */
  currentRoles: Employment[];
  compliance: Compliance;
};

/** `GET /experts`: filters are `name`, `company` and `sector` (a slug). */
export async function listExperts(
  query: ListQuery,
  signal?: AbortSignal,
): Promise<Paged<ExpertListItem>> {
  const { data } = await apiClient.get<Paged<ExpertListItem>>("/experts", {
    params: { ...query.filters, page: query.page, pageSize: query.pageSize },
    signal,
  });
  return data;
}

/** `GET /sectors`: every sector, A to Z. Not paged. */
export async function listSectors(signal?: AbortSignal): Promise<Sector[]> {
  const { data } = await apiClient.get<{ items: Sector[] }>("/sectors", {
    signal,
  });
  return data.items;
}

export type Expert = {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  bio: string;
  hourlyRate: number;
  /** ISO 4217 code, such as EUR. */
  currency: string;
  sectors: Sector[];
  /** Roles that aren't deleted, newest start date first. */
  employments: Employment[];
  compliance: Compliance;
  createdAt: string;
  updatedAt: string;
};

export type RecordComplianceInput = {
  /** YYYY-MM-DD, today or earlier in UTC. */
  termsSignedAt: string;
  conflictCheckPassed: boolean;
};

/** `GET /experts/{id}`. */
export async function getExpert(
  id: string,
  signal?: AbortSignal,
): Promise<Expert> {
  const { data } = await apiClient.get<Expert>(
    `/experts/${encodeURIComponent(id)}`,
    { signal },
  );
  return data;
}

/** `PUT /experts/{id}/compliance`. CO only. Returns the updated expert. */
export async function recordCompliance(
  id: string,
  input: RecordComplianceInput,
): Promise<Expert> {
  const { data } = await apiClient.put<Expert>(
    `/experts/${encodeURIComponent(id)}/compliance`,
    input,
  );
  return data;
}

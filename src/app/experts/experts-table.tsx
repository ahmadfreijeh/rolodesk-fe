"use client";

import Link from "next/link";
import { ComplianceBadge } from "@/components/compliance-badge";
import { ErrorAlert } from "@/components/error-alert";
import {
  ListTable,
  type ListColumn,
  type ListFilter,
} from "@/components/list-table";
import { useSectors } from "@/hooks/api/use-sectors";
import { listExperts, type ExpertListItem } from "@/api/experts-api";

const COLUMNS: ListColumn<ExpertListItem>[] = [
  {
    key: "name",
    header: "Name",
    cell: (expert) => (
      <Link
        href={`/experts/${expert.id}`}
        className="text-primary hover:text-primary-hover hover:underline"
      >
        {expert.name}
      </Link>
    ),
  },
  {
    key: "currentRole",
    header: "Current role",
    cell: (expert) =>
      expert.currentRoles.length === 0
        ? "—"
        : expert.currentRoles.map((role) => (
            <div key={role.id}>
              {role.jobTitle}, {role.company.name}
            </div>
          )),
  },
  {
    key: "sectors",
    header: "Sectors",
    cell: (expert) => expert.sectors.map((sector) => sector.name).join(", "),
  },
  { key: "country", header: "Country", cell: (expert) => expert.country },
  {
    key: "compliance",
    header: "Compliance",
    cell: (expert) => <ComplianceBadge compliance={expert.compliance} />,
  },
];

/** The experts list with name, company and sector filters (FE T009). */
export function ExpertsTable() {
  const { sectors, error: sectorsError } = useSectors();

  const filters: ListFilter[] = [
    {
      key: "name",
      kind: "text",
      label: "Name",
      placeholder: "Search by name",
    },
    {
      key: "company",
      kind: "text",
      label: "Company",
      placeholder: "Company (current or past)",
    },
    {
      key: "sector",
      kind: "select",
      label: "Sector",
      allLabel: "All sectors",
      options: sectors.map((sector) => ({
        value: sector.slug,
        label: sector.name,
      })),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {sectorsError && (
        <ErrorAlert
          message={sectorsError.message}
          requestId={sectorsError.requestId}
        />
      )}
      <ListTable
        fetchPage={listExperts}
        columns={COLUMNS}
        rowKey={(expert) => expert.id}
        filters={filters}
        emptyMessage="No experts yet."
        noMatchMessage="No experts match these filters."
      />
    </div>
  );
}

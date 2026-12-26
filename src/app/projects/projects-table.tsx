"use client";

import Link from "next/link";
import {
  ListTable,
  type ListColumn,
  type ListFilter,
} from "@/components/list-table";
import { ProjectStatusBadge } from "@/components/project-status-badge";
import { formatCredits, truncate } from "@/lib/format";
import { listProjects, type Project } from "@/api/projects-api";

/** Longer briefs are cut. The full text is in the tooltip. */
const BRIEF_LENGTH = 50;

const COLUMNS: ListColumn<Project>[] = [
  {
    key: "brief",
    header: "Brief",
    cell: (project) => (
      <Link
        href={`/projects/${project.id}`}
        title={project.brief}
        className="text-primary hover:text-primary-hover hover:underline"
      >
        {truncate(project.brief, BRIEF_LENGTH)}
      </Link>
    ),
  },
  { key: "client", header: "Client", cell: (project) => project.account.name },
  { key: "owner", header: "Owner", cell: (project) => project.owner.name },
  {
    key: "status",
    header: "Status",
    cell: (project) => (
      <ProjectStatusBadge
        status={project.status}
        overBudget={project.overBudget}
      />
    ),
  },
  {
    key: "credits",
    header: "Credits",
    align: "right",
    cell: (project) =>
      `${formatCredits(project.creditsUsed)} / ${formatCredits(project.callBudgetCredits)} credits`,
  },
];

const FILTERS: ListFilter[] = [
  {
    key: "status",
    kind: "select",
    label: "Status",
    allLabel: "All statuses",
    options: [
      { value: "Open", label: "Open" },
      { value: "Closed", label: "Closed" },
    ],
  },
];

/** The projects list with a status filter (FE T011). */
export function ProjectsTable() {
  return (
    <ListTable
      fetchPage={listProjects}
      columns={COLUMNS}
      rowKey={(project) => project.id}
      filters={FILTERS}
      emptyMessage="No projects yet."
      noMatchMessage="No projects match these filters."
    />
  );
}

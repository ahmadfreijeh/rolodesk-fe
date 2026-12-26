"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useUser } from "@/components/session-gate";
import { StageBadge } from "@/components/stage-badge";
import { StatusBadge } from "@/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PipelineEntry } from "@/api/projects-api";
import { formatDateTime } from "@/lib/format";

type PipelineTableProps = {
  entries: PipelineEntry[];
  /** The row's actions (FE T013). Left out, the table is read-only. */
  renderActions?: (entry: PipelineEntry) => ReactNode;
};

/** Every expert on the project, in the order added (FE T012). */
export function PipelineTable({ entries, renderActions }: PipelineTableProps) {
  const { timeZone } = useUser();
  const columnCount = renderActions ? 6 : 5;

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="text-muted-foreground">Expert</TableHead>
            <TableHead className="text-muted-foreground">Stage</TableHead>
            <TableHead className="text-muted-foreground">Compliance</TableHead>
            <TableHead className="text-muted-foreground">Reason</TableHead>
            <TableHead className="text-right text-muted-foreground">
              Last moved
            </TableHead>
            {renderActions && (
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={columnCount}
                className="py-6 text-center text-muted-foreground"
              >
                No experts on this project yet.
              </TableCell>
            </TableRow>
          ) : (
            entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>
                  <Link
                    href={`/experts/${entry.expert.id}`}
                    className="text-primary hover:text-primary-hover hover:underline"
                  >
                    {entry.expert.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <StageBadge stage={entry.stage} />
                </TableCell>
                <TableCell>
                  {/* Pipeline entries don't carry Expiring soon yet. */}
                  {entry.expert.complianceStatus === "complete" ? (
                    <StatusBadge tone="success">Complete</StatusBadge>
                  ) : (
                    <StatusBadge tone="danger">Not complete</StatusBadge>
                  )}
                </TableCell>
                <TableCell className="whitespace-normal">
                  {entry.reason ?? "—"}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatDateTime(entry.movedAt, timeZone)}
                </TableCell>
                {renderActions && (
                  <TableCell className="text-right">
                    {renderActions(entry)}
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

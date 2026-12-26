"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CallStatusBadge } from "@/components/call-status-badge";
import { useUser } from "@/components/session-gate";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Call, PipelineEntry } from "@/api/projects-api";
import {
  formatCredits,
  formatDateTime,
  formatMinutes,
  formatMoney,
} from "@/lib/format";

export type EntryWithCall = PipelineEntry & { call: Call };

const HEAD = "text-muted-foreground";
const NUMBER_HEAD = "text-right text-muted-foreground";
const NUMBER_CELL = "text-right tabular-nums";

/** The entries that have a call, newest start first. */
function entriesWithCalls(entries: PipelineEntry[]): EntryWithCall[] {
  return entries
    .filter((entry): entry is EntryWithCall => entry.call !== null)
    .sort((a, b) => Date.parse(b.call.startsAt) - Date.parse(a.call.startsAt));
}

function minutesOrDash(minutes: number | null): string {
  return minutes === null ? "—" : formatMinutes(minutes);
}

type CallsTableProps = {
  entries: PipelineEntry[];
  /** The row's actions (FE T016). Left out, the table is read-only. */
  renderActions?: (entry: EntryWithCall) => ReactNode;
};

/** Every call on the project, in the user's own time zone (FE T014). */
export function CallsTable({ entries, renderActions }: CallsTableProps) {
  const { timeZone } = useUser();
  const rows = entriesWithCalls(entries);
  const columnCount = renderActions ? 9 : 8;

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={HEAD}>Expert</TableHead>
            <TableHead className={HEAD}>Status</TableHead>
            <TableHead className={NUMBER_HEAD}>Starts ({timeZone})</TableHead>
            <TableHead className={NUMBER_HEAD}>Planned</TableHead>
            <TableHead className={NUMBER_HEAD}>Actual</TableHead>
            <TableHead className={NUMBER_HEAD}>Billable</TableHead>
            <TableHead className={NUMBER_HEAD}>Fee</TableHead>
            <TableHead className={NUMBER_HEAD}>Credits</TableHead>
            {renderActions && (
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={columnCount}
                className="py-6 text-center text-muted-foreground"
              >
                No calls on this project yet.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((entry) => {
              const { expert, call } = entry;
              return (
                <TableRow key={call.id}>
                  <TableCell>
                    <Link
                      href={`/experts/${expert.id}`}
                      className="text-primary hover:text-primary-hover hover:underline"
                    >
                      {expert.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <CallStatusBadge status={call.status} />
                  </TableCell>
                  <TableCell className={NUMBER_CELL}>
                    {formatDateTime(call.startsAt, timeZone)}
                  </TableCell>
                  <TableCell className={NUMBER_CELL}>
                    {formatMinutes(call.plannedMinutes)}
                  </TableCell>
                  <TableCell className={NUMBER_CELL}>
                    {minutesOrDash(call.actualMinutes)}
                  </TableCell>
                  <TableCell className={NUMBER_CELL}>
                    {minutesOrDash(call.billableMinutes)}
                  </TableCell>
                  <TableCell className={NUMBER_CELL}>
                    {call.fee
                      ? formatMoney(call.fee.amount, call.fee.currency)
                      : "—"}
                  </TableCell>
                  <TableCell className={NUMBER_CELL}>
                    {call.credits === null ? "—" : formatCredits(call.credits)}
                  </TableCell>
                  {renderActions && (
                    <TableCell className="text-right">
                      {renderActions(entry)}
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

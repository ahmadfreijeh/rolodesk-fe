"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ComplianceBadge } from "@/components/compliance-badge";
import { ErrorAlert } from "@/components/error-alert";
import { useUser } from "@/components/session-gate";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useExpert } from "@/hooks/api/use-expert";
import type { Expert } from "@/api/experts-api";
import { formatDate, formatMoney } from "@/lib/format";
import { RecordComplianceDialog } from "./record-compliance-dialog";

const NOT_RECORDED = "Not recorded";

export function ExpertDetails({ id }: { id: string }) {
  const { expert, error, loading, setExpert } = useExpert(id);

  if (loading) {
    return <main className="p-6 text-muted-foreground">Loading…</main>;
  }

  if (error?.code === "NotFound" || error?.code === "ValidationError") {
    return (
      <main className="flex flex-col items-start gap-2 p-6">
        <p>Expert not found.</p>
        <Link
          href="/experts"
          className="text-primary hover:text-primary-hover hover:underline"
        >
          Back to Experts
        </Link>
      </main>
    );
  }

  if (error || !expert) {
    return (
      <main className="p-6">
        {error && (
          <ErrorAlert message={error.message} requestId={error.requestId} />
        )}
      </main>
    );
  }

  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">{expert.name}</h1>
      <ProfileSection expert={expert} />
      <Section title="Sectors">
        <p>{expert.sectors.map((sector) => sector.name).join(", ")}</p>
      </Section>
      <EmploymentSection expert={expert} />
      <ComplianceSection expert={expert} onRecorded={setExpert} />
    </main>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 border-t pt-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function ProfileSection({ expert }: { expert: Expert }) {
  return (
    <Section title="Profile">
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Email">{expert.email}</Field>
        <Field label="Phone">{expert.phone}</Field>
        <Field label="Country">{expert.country}</Field>
        <Field label="Hourly rate">
          <span className="tabular-nums">
            {formatMoney(expert.hourlyRate, expert.currency)}
          </span>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Bio">
            <span className="whitespace-pre-line">{expert.bio}</span>
          </Field>
        </div>
      </dl>
    </Section>
  );
}

function EmploymentSection({ expert }: { expert: Expert }) {
  return (
    <Section title="Employment history">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-muted-foreground">Company</TableHead>
              <TableHead className="text-muted-foreground">Job title</TableHead>
              <TableHead className="text-right text-muted-foreground">
                Start
              </TableHead>
              <TableHead className="text-right text-muted-foreground">
                End
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expert.employments.map((role) => (
              <TableRow key={role.id}>
                <TableCell>{role.company.name}</TableCell>
                <TableCell>{role.jobTitle}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatDate(role.startDate)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {role.endDate ? formatDate(role.endDate) : "Current"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Section>
  );
}

function ComplianceSection({
  expert,
  onRecorded,
}: {
  expert: Expert;
  onRecorded: (expert: Expert) => void;
}) {
  const user = useUser();
  const { termsSignedAt, conflictCheckPassed } = expert.compliance;

  return (
    <Section
      title="Compliance"
      action={
        user.role === "CO" && (
          <RecordComplianceDialog expert={expert} onRecorded={onRecorded} />
        )
      }
    >
      <div>
        <ComplianceBadge compliance={expert.compliance} />
      </div>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Terms signed on">
          <span className="tabular-nums">
            {termsSignedAt ? formatDate(termsSignedAt) : NOT_RECORDED}
          </span>
        </Field>
        <Field label="Conflict check">
          {conflictCheckPassed === null
            ? NOT_RECORDED
            : conflictCheckPassed
              ? "Passed"
              : "Not passed"}
        </Field>
      </dl>
    </Section>
  );
}

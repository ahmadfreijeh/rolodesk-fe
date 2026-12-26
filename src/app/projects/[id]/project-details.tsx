"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { ProjectStatusBadge } from "@/components/project-status-badge";
import { StatusBadge } from "@/components/status-badge";
import { useProject } from "@/hooks/api/use-project";
import type {
  ClientAccountType,
  ProjectDetails as Project,
} from "@/api/projects-api";
import { formatCredits } from "@/lib/format";
import { CallsSection } from "./calls-section";
import { PipelineSection } from "./pipeline-section";
import { ProjectTabs } from "./project-tabs";

const ACCOUNT_TYPES: Record<ClientAccountType, string> = {
  consulting: "Consulting",
  fund: "Fund",
  corporate: "Corporate",
};

export function ProjectDetails({ id }: { id: string }) {
  const { project, error, loading, reload } = useProject(id);

  if (loading && !project) {
    return <main className="p-6 text-muted-foreground">Loading…</main>;
  }

  if (error?.code === "NotFound" || error?.code === "ValidationError") {
    return (
      <main className="flex flex-col items-start gap-2 p-6">
        <p>Project not found.</p>
        <Link
          href="/projects"
          className="text-primary hover:text-primary-hover hover:underline"
        >
          Back to Projects
        </Link>
      </main>
    );
  }

  if (error || !project) {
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
      <h1 className="text-xl font-semibold">{project.account.name}</h1>
      <ProjectTabs
        panels={{
          overview: <Overview project={project} />,
          budget: <Budget project={project} />,
          pipeline: <PipelineSection project={project} onChanged={reload} />,
          calls: <CallsSection project={project} onChanged={reload} />,
        }}
      />
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t pt-6">
      <h3 className="text-base font-semibold">{title}</h3>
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

function Overview({ project }: { project: Project }) {
  const { account, mainContact, restrictedCompanies } = project;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Brief">
        <p className="whitespace-pre-line">{project.brief}</p>
      </Section>
      <Section title="Client">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name">{account.name}</Field>
          <Field label="Type">{ACCOUNT_TYPES[account.type]}</Field>
        </dl>
      </Section>
      <Section title="Main contact">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Name">{mainContact.name}</Field>
          <Field label="Email">{mainContact.email}</Field>
          <Field label="Phone">{mainContact.phone}</Field>
        </dl>
      </Section>
      <Section title="Owner">
        <p>{project.owner.name}</p>
      </Section>
      <Section title="Status">
        <div>
          <ProjectStatusBadge
            status={project.status}
            overBudget={project.overBudget}
          />
        </div>
      </Section>
      <Section title="Restricted companies">
        <p>
          {restrictedCompanies.length === 0
            ? "None"
            : restrictedCompanies.map((company) => company.name).join(", ")}
        </p>
      </Section>
    </div>
  );
}

function Budget({ project }: { project: Project }) {
  const { creditsUsed, callBudgetCredits, overBudget } = project;
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Used">
          <Credits value={creditsUsed} />
        </Field>
        <Field label="Budget">
          <Credits value={callBudgetCredits} />
        </Field>
        <Field label="Left">
          <Credits value={callBudgetCredits - creditsUsed} />
        </Field>
      </dl>
      <BudgetProgress used={creditsUsed} budget={callBudgetCredits} />
      {overBudget && (
        <div>
          <StatusBadge tone="danger">Over budget</StatusBadge>
        </div>
      )}
    </div>
  );
}

/** The bar stops at full; the text shows the real percent, such as 125%. */
function BudgetProgress({ used, budget }: { used: number; budget: number }) {
  if (budget <= 0) return null;
  const percent = Math.round((used / budget) * 100);
  const filled = Math.min(percent, 100);
  return (
    <div className="flex max-w-md items-center gap-3">
      <div
        role="progressbar"
        aria-label="Budget used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={filled}
        aria-valuetext={`${percent}% used`}
        className="h-2 flex-1 overflow-hidden rounded-sm bg-muted"
      >
        <div className="h-full bg-neutral" style={{ width: `${filled}%` }} />
      </div>
      <span className="text-muted-foreground tabular-nums">
        {percent}% used
      </span>
    </div>
  );
}

function Credits({ value }: { value: number }) {
  return <span className="tabular-nums">{formatCredits(value)} credits</span>;
}

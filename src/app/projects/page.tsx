import { Suspense } from "react";
import { ProjectsTable } from "./projects-table";

// The projects list (FE T011).
export default function ProjectsPage() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">Projects</h1>
      {/* The table reads the URL query, which needs a Suspense boundary. */}
      <Suspense>
        <ProjectsTable />
      </Suspense>
    </main>
  );
}

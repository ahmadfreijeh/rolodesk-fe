import { Suspense } from "react";
import { ExpertsTable } from "./experts-table";

// The experts list and search (FE T009).
export default function ExpertsPage() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">Experts</h1>
      {/* The table reads the URL query, which needs a Suspense boundary. */}
      <Suspense>
        <ExpertsTable />
      </Suspense>
    </main>
  );
}

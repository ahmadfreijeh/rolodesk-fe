import { ProjectTabs } from "./project-tabs";

// An empty project page (FE T006). The id isn't checked yet.
export default function ProjectPage() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">Project</h1>
      <ProjectTabs />
    </main>
  );
}

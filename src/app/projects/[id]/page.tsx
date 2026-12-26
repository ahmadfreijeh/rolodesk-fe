import { ProjectDetails } from "./project-details";

// One project: Overview, Budget and Pipeline (FE T012).
export default async function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  const { id } = await params;
  return <ProjectDetails id={id} />;
}

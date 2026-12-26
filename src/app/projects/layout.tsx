import { ProjectsGate } from "@/components/projects-gate";

export default function ProjectsLayout({ children }: LayoutProps<"/projects">) {
  return <ProjectsGate>{children}</ProjectsGate>;
}

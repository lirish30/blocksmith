import { ProjectShell } from "@/components/project-shell";

export default async function ProjectPage({
  params
}: {
  params: Promise<{ id: string; tab?: string[] }>;
}) {
  const { id, tab } = await params;

  return <ProjectShell projectId={id} activeTab={tab?.[0] ?? "pages"} />;
}

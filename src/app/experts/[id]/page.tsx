import { ExpertDetails } from "./expert-details";

// One expert, and recording compliance for COs (FE T010).
export default async function ExpertPage({
  params,
}: PageProps<"/experts/[id]">) {
  const { id } = await params;
  return <ExpertDetails id={id} />;
}

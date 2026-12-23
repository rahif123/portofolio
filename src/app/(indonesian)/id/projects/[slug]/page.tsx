import { CaseStudy, metadata } from "@/components/site";
import { projects } from "@/content/portfolio";
export const dynamicParams = false;
export const generateStaticParams = () =>
  projects.map((p) => ({ slug: p.slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return metadata(
    "id",
    projects.find((p) => p.slug === slug),
  );
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <CaseStudy lang="id" slug={slug} />;
}

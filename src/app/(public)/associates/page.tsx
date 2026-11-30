import { AssociateCard } from "@/components/content/AssociateCard";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getLive } from "@/lib/live";

export async function generateMetadata() {
  const { siteConfig, publicationFlags } = await getLive();
  return {
    ...createPageMetadata(
      "Associates",
      `Names and photographs of associates at ${siteConfig.practiceName}.`,
      "/associates",
    ),
    robots: publicationFlags.associatesConfirmed
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export default async function AssociatesPage() {
  const { associates, siteConfig } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Associates"
        title="Associates"
        description={`Names and photographs for ${siteConfig.practiceName}.`}
      />
      <Section>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {associates.map((associate) => (
            <AssociateCard key={associate.id} associate={associate} />
          ))}
        </div>
      </Section>
    </>
  );
}

import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getLive } from "@/lib/live";

export const metadata = createPageMetadata(
  "Areas of Practice",
  "Informational compendium of legal practice areas.",
  "/practice-areas",
);

export default async function PracticeAreasHubPage() {
  const { practiceAreas } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Practice Areas"
        title="Fields of Legal Practice"
        description="Educational catalogue of statutory subject areas."
      />
      <Section className="bg-surface-container-low py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {practiceAreas.map((area, index) => (
            <article
              key={area.slug}
              className="flex h-full flex-col justify-between rounded border border-outline-variant/40 bg-surface-container-lowest p-5 sm:p-6"
            >
              <div>
                <span className="mb-3 block type-label-sm tracking-wider text-secondary">
                  {String(index + 1).padStart(2, "0")} / {area.category}
                </span>
                <h2 className="mb-3 type-headline-sm text-primary">{area.title}</h2>
                <p className="mb-4 type-body-sm text-on-surface-variant">{area.summary}</p>
                <p className="type-body-sm text-primary">
                  <span className="type-label-sm text-on-surface/70">Statutes: </span>
                  {area.statutes}
                </p>
              </div>
              <Link
                href={`/practice-areas/${area.slug}`}
                className="group mt-6 inline-flex items-center type-label-md text-primary hover:text-secondary"
              >
                View information
                <MaterialIcon
                  name="arrow_forward"
                  className="ml-1 text-sm transition-transform group-hover:translate-x-1"
                />
              </Link>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProseSection } from "@/components/content/ProseSection";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getLive } from "@/lib/live";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { practiceAreas } = await getLive();
  return practiceAreas.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { practiceAreas } = await getLive();
  const area = practiceAreas.find((item) => item.slug === slug);
  if (!area) return createPageMetadata("Practice Area");
  return createPageMetadata(
    area.title,
    `Informational overview of ${area.title}. Educational content only.`,
    `/practice-areas/${slug}`,
  );
}

export default function PracticeAreaDetailPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <PracticeAreaBody params={params} />
    </Suspense>
  );
}

async function PracticeAreaBody({ params }: Props) {
  const { slug } = await params;
  const { practiceAreas } = await getLive();
  const area = practiceAreas.find((item) => item.slug === slug);
  if (!area) notFound();

  return (
    <>
      <PageHero
        eyebrow={area.category}
        title={area.title}
        description={area.summary}
      />
      <Section>
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
          <div className="space-y-6 lg:col-span-2">
            <ProseSection title="Statutory scope (informational)">
              <p>
                This page summarises generally applicable statutes and forums
                associated with {area.title}. It does not describe live matters
                or outcomes.
              </p>
              <p>
                <strong className="text-primary">Reference statutes: </strong>
                {area.statutes}
              </p>
            </ProseSection>
            <ProseSection title="General procedural context">
              <p>
                Matters in this area are generally considered under the statutes
                listed above, before the forums and according to the procedures
                those laws provide. Procedural steps, limitation periods, and
                remedies depend on the facts of each matter and the forum seized.
              </p>
              <p>
                Users must not treat this material as advice for a specific
                dispute.
              </p>
            </ProseSection>
          </div>
          <aside className="rounded border border-outline-variant/40 bg-surface-container-low p-6">
            <h2 className="mb-4 type-headline-sm text-primary">Related information</h2>
            <ul className="space-y-3 type-body-sm">
              <li>
                <Link href="/practice-information" className="text-primary hover:text-secondary">
                  Legal practice information
                </Link>
              </li>
              <li>
                <Link href="/resources/guides" className="text-primary hover:text-secondary">
                  Legal guides (generic)
                </Link>
              </li>
              <li>
                <Link href="#inquiry" className="text-primary hover:text-secondary">
                  Send an inquiry
                </Link>
              </li>
            </ul>
          </aside>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/practice-areas" variant="ghost">
            All practice areas
          </Button>
          <Button href="#inquiry" variant="primary">
            Inquire
          </Button>
        </div>
      </Section>
    </>
  );
}

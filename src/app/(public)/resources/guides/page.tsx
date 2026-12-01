import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { getLive } from "@/lib/live";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Legal Guides",
  "Short educational guides to court procedure. Not legal advice.",
  "/resources/guides",
);

export default async function LegalGuidesPage() {
  const { guides } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Articles"
        title="Legal Guides"
        description="High-level guides for orientation only. Procedures should be checked against the current rules."
      />
      <Section>
        <ul className="space-y-4">
          {guides.map((guide) => (
            <li
              key={guide.id}
              className="rounded border border-outline-variant/40 bg-surface-container-lowest p-5 sm:p-6"
            >
              <h2 className="mb-2 type-headline-sm text-primary">{guide.title}</h2>
              <Link href={guide.href} className="type-label-md text-primary hover:text-secondary">
                View information →
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
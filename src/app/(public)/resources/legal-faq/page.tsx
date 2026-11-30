import { Accordion } from "@/components/ui/Accordion";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getLive } from "@/lib/live";

export const metadata = createPageMetadata(
  "Frequently Asked Legal Questions",
  "Educational answers to common legal questions. Not legal advice.",
  "/resources/legal-faq",
);

export default async function LegalFaqPage() {
  const { legalFaq } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Articles"
        title="Frequently Asked Legal Questions"
        description="General definitions and process descriptions for educational orientation."
      />
      <Section>
        <Accordion items={legalFaq} />
      </Section>
    </>
  );
}
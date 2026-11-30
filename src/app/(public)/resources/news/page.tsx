import { ProseSection } from "@/components/content/ProseSection";
import { PageHero } from "@/components/ui/PageHero";
import { getLive } from "@/lib/live";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Legal News & Developments",
  "Educational legal news for general information only.",
  "/resources/news",
);

export default async function LegalNewsPage() {
  const { news } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Articles"
        title="Legal News & Developments"
        description="Neutral educational summaries of public legal developments."
      />
      <Section>
        {news.length === 0 ? (
          <div className="rounded border border-outline-variant/40 bg-surface-container-lowest p-6 sm:p-8">
            <h2 className="type-headline-sm text-primary">No news items published</h2>
            <p className="mt-3 max-w-2xl type-body-md text-on-surface-variant">
              Summaries of public legal developments will appear here when they
              are added. This page is for general information only and is not
              legal advice.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {news.map((item) => (
              <ProseSection key={item.id} title={item.title}>
                <p>{item.summary}</p>
              </ProseSection>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}

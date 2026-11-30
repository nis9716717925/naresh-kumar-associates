import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getLive } from "@/lib/live";

export const metadata = createPageMetadata(
  "Law Updates",
  "Factual legal updates and educational information — no solicitation.",
  "/resources/updates",
);

export default async function LawUpdatesPage() {
  const { lawUpdates: published } = await getLive();

  return (
    <>
      <PageHero
        eyebrow="Articles"
        title="Law Updates"
        description="Educational summaries of legislative, regulatory, and court-related developments."
      />
      <Section>
        {published.length === 0 ? (
          <div className="rounded border border-outline-variant/40 bg-surface-container-lowest p-6 sm:p-8">
            <h2 className="type-headline-sm text-primary">No updates published yet</h2>
            <p className="mt-3 type-body-md text-on-surface-variant">
              Published updates will appear here with a date and a source
              citation. Each note is for educational reference only.
            </p>
          </div>
        ) : (
          <ul className="space-y-6">
            {published.map((update) => (
              <li
                key={update.slug}
                className="rounded border border-outline-variant/40 bg-surface-container-lowest p-5 sm:p-6"
              >
                <p className="type-label-sm uppercase tracking-wider text-secondary">
                  {update.date}
                </p>
                <h2 className="mt-2 type-headline-sm text-primary">
                  {update.title}
                </h2>
                <p className="mt-3 type-body-sm text-on-surface-variant">
                  {update.summary}
                </p>
                <p className="mt-3 type-body-sm text-on-surface-variant">
                  Source: {update.source}
                </p>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 type-body-sm text-on-surface-variant">
          Related:{" "}
          <Link href="/resources/articles" className="text-primary underline">
            Articles
          </Link>
          {" · "}
          <Link href="/resources/news" className="text-primary underline">
            News
          </Link>
        </p>
      </Section>
    </>
  );
}

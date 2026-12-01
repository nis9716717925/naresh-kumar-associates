import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { displayValue } from "@/lib/site";
import { getLive } from "@/lib/live";

export const metadata = createPageMetadata(
  "Legal Articles",
  "Educational legal articles. Not legal advice.",
  "/resources/articles",
);

export default async function ArticlesIndexPage() {
  const { articles } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Articles"
        title="Legal Articles"
        description="Educational notes on selected legal topics. Not legal advice."
      />
      <Section className="bg-surface-container-low py-10 sm:py-12 lg:py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {articles.map((article) => (
            <article
              key={article.slug}
              className="flex h-full flex-col rounded border border-outline-variant/40 bg-surface-container-lowest p-5 sm:p-6"
            >
              <div className="mb-3 flex justify-between text-xs text-on-surface-variant">
                <span className="type-label-sm text-secondary">{article.category}</span>
                {displayValue(article.date) && <span>{article.date}</span>}
              </div>
              <h2 className="mb-3 type-headline-sm text-primary">{article.title}</h2>
              <p className="mb-4 type-body-sm text-on-surface-variant">{article.excerpt}</p>
              <Link
                href={`/resources/articles/${article.slug}`}
                className="type-label-sm text-primary underline underline-offset-4 hover:text-secondary"
              >
                View information →
              </Link>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
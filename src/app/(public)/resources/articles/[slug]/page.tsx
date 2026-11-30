import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getLive } from "@/lib/live";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { articles } = await getLive();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { articles } = await getLive();
  const article = articles.find((item) => item.slug === slug);
  if (!article) return createPageMetadata("Article");
  return createPageMetadata(
    article.title,
    article.excerpt,
    `/resources/articles/${slug}`,
  );
}

export default function ArticleDetailPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <ArticleBody params={params} />
    </Suspense>
  );
}

async function ArticleBody({ params }: Props) {
  const { slug } = await params;
  const { articles } = await getLive();
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  return (
    <>
      <PageHero
        eyebrow={article.category}
        title={article.title}
        description="Educational note for general information only. Not legal advice."
      />
      <Section>
        <article className="max-w-3xl space-y-4 type-body-md leading-relaxed text-on-surface-variant">
          {article.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </article>
        <p className="mt-10">
          <Link href="/resources/articles" className="type-label-md text-primary hover:text-secondary">
            ← Back to articles
          </Link>
        </p>
      </Section>
    </>
  );
}
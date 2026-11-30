export const instant = false;

import Link from "next/link";
import { AdminHeading, Panel } from "@/components/admin/AdminShell";
import { readContent } from "@/lib/content-store";

export const metadata = { title: "Articles — Private registry" };

export default async function ArticlesAdminPage() {
  const { articles } = await readContent();
  return (
    <>
      <AdminHeading eyebrow="Writing" title="Articles" description="Educational notes published under the Articles menu." />
      <Panel>
        <ul className="divide-y divide-[#eee6d8]">
          {articles.map((article) => (
            <li key={article.slug} className="flex items-center justify-between gap-3 py-3">
              <span>
                <span className="block type-body-md">{article.title}</span>
                <span className="type-body-sm text-on-surface-variant">{article.published ? "Published" : "Hidden"}</span>
              </span>
              <Link href={`/admin/articles/${article.slug}`} className="type-label-sm uppercase tracking-wider text-secondary">Edit</Link>
            </li>
          ))}
        </ul>
      </Panel>
      <p className="mt-6">
        <Link href="/admin/articles/new" className="type-label-sm uppercase tracking-wider text-primary">Write an article</Link>
      </p>
    </>
  );
}

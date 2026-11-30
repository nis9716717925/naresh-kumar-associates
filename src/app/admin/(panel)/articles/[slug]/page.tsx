export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { deleteArticleAction, saveArticleAction } from "@/app/admin/actions";
import {
  AdminHeading,
  AreaField,
  CheckField,
  Panel,
  SavedNote,
  SaveBar,
  TextField,
} from "@/components/admin/AdminShell";
import { readContent } from "@/lib/content-store";

export const metadata = { title: "Edit article — Private registry" };

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { slug } = await params;
  const { saved } = await searchParams;
  const article = slug === "new" ? null : (await readContent()).articles.find((item) => item.slug === slug);
  return (
    <>
      <AdminHeading eyebrow="Writing" title={article?.title || "New article"} />
      <SavedNote saved={saved} />
      <form action={saveArticleAction}>
        <CsrfField />
        <Panel>
          <div className="grid gap-4">
            <TextField label="Title" name="title" defaultValue={article?.title} />
            <TextField label="Address slug" name="slug" defaultValue={article?.slug} />
            <TextField label="Category" name="category" defaultValue={article?.category} />
            <TextField label="Date" name="date" defaultValue={article?.date} />
            <AreaField label="Excerpt" name="excerpt" defaultValue={article?.excerpt} rows={3} />
            <AreaField label="Body" name="body" defaultValue={article?.body.join("\n")} rows={10} hint="One paragraph on each line." />
            <CheckField label="Published" name="published" defaultChecked={article?.published ?? true} />
            <SaveBar />
          </div>
        </Panel>
      </form>
      {article && (
        <form action={deleteArticleAction} className="mt-4">
          <CsrfField />
          <input type="hidden" name="slug" value={article.slug} />
          <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Delete article</button>
        </form>
      )}
    </>
  );
}

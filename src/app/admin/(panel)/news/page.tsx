export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { deleteNewsAction, saveNewsAction } from "@/app/admin/actions";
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

export const metadata = { title: "News — Private registry" };

export default async function NewsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const { news } = await readContent();
  return (
    <>
      <AdminHeading eyebrow="Writing" title="News" description="Short public-domain summaries. Leave the page empty until there is something worth publishing." />
      <SavedNote saved={saved} />
      <div className="space-y-5">
        {news.map((item) => (
          <Panel key={item.id}>
            <form action={saveNewsAction} className="grid gap-4">
              <CsrfField />
              <input type="hidden" name="id" value={item.id} />
              <TextField label="Title" name="title" defaultValue={item.title} />
              <AreaField label="Summary" name="summary" defaultValue={item.summary} />
              <CheckField label="Published" name="published" defaultChecked={item.published} />
              <SaveBar />
            </form>
            <form action={deleteNewsAction} className="mt-3">
              <CsrfField />
              <input type="hidden" name="id" value={item.id} />
              <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Remove</button>
            </form>
          </Panel>
        ))}
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-headline)] text-2xl">Add a news note</h2>
          <form action={saveNewsAction} className="grid gap-4">
            <CsrfField />
            <TextField label="Title" name="title" />
            <AreaField label="Summary" name="summary" />
            <CheckField label="Published" name="published" defaultChecked />
            <SaveBar label="Add news" />
          </form>
        </Panel>
      </div>
    </>
  );
}

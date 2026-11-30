export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { deleteUpdateAction, saveUpdateAction } from "@/app/admin/actions";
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

export const metadata = { title: "Law updates — Private registry" };

export default async function UpdatesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const { lawUpdates } = await readContent();
  return (
    <>
      <AdminHeading eyebrow="Writing" title="Law updates" description="Dated notes with a source. Only published entries appear on the site." />
      <SavedNote saved={saved} />
      <div className="space-y-5">
        {lawUpdates.map((update) => (
          <Panel key={update.slug}>
            <form action={saveUpdateAction} className="grid gap-4">
              <CsrfField />
              <input type="hidden" name="slug" value={update.slug} />
              <TextField label="Title" name="title" defaultValue={update.title} />
              <TextField label="Date" name="date" defaultValue={update.date} />
              <TextField label="Source" name="source" defaultValue={update.source} />
              <AreaField label="Summary" name="summary" defaultValue={update.summary} />
              <CheckField label="Published" name="published" defaultChecked={update.published} />
              <SaveBar />
            </form>
            <form action={deleteUpdateAction} className="mt-3">
              <CsrfField />
              <input type="hidden" name="slug" value={update.slug} />
              <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Remove</button>
            </form>
          </Panel>
        ))}
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-headline)] text-2xl">Add an update</h2>
          <form action={saveUpdateAction} className="grid gap-4">
            <CsrfField />
            <TextField label="Title" name="title" />
            <TextField label="Date" name="date" />
            <TextField label="Source" name="source" />
            <AreaField label="Summary" name="summary" />
            <CheckField label="Published" name="published" defaultChecked />
            <SaveBar label="Add update" />
          </form>
        </Panel>
      </div>
    </>
  );
}

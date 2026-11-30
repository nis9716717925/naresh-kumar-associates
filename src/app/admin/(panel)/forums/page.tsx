export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { deleteForumAction, saveForumAction } from "@/app/admin/actions";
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

export const metadata = { title: "Forums — Private registry" };

export default async function ForumsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const { forums } = await readContent();
  return (
    <>
      <AdminHeading eyebrow="Courts" title="Forums" description="These cards appear on the homepage and the practice information page." />
      <SavedNote saved={saved} />
      <div className="space-y-5">
        {forums.map((forum) => (
          <Panel key={forum.id}>
            <form action={saveForumAction} className="grid gap-4">
              <CsrfField />
              <input type="hidden" name="id" value={forum.id} />
              <TextField label="Title" name="title" defaultValue={forum.title} />
              <TextField label="Label" name="label" defaultValue={forum.label} />
              <TextField label="Icon name" name="icon" defaultValue={forum.icon} />
              <AreaField label="Description" name="description" defaultValue={forum.description} rows={3} />
              <CheckField label="Published" name="published" defaultChecked={forum.published} />
              <SaveBar />
            </form>
            <form action={deleteForumAction} className="mt-3">
              <CsrfField />
              <input type="hidden" name="id" value={forum.id} />
              <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Remove</button>
            </form>
          </Panel>
        ))}
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-headline)] text-2xl">Add a forum</h2>
          <form action={saveForumAction} className="grid gap-4">
            <CsrfField />
            <TextField label="Title" name="title" />
            <TextField label="Label" name="label" />
            <TextField label="Icon name" name="icon" defaultValue="gavel" />
            <AreaField label="Description" name="description" rows={3} />
            <CheckField label="Published" name="published" defaultChecked />
            <SaveBar label="Add forum" />
          </form>
        </Panel>
      </div>
    </>
  );
}

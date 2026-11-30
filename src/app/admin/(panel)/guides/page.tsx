export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { deleteGuideAction, saveGuideAction } from "@/app/admin/actions";
import {
  AdminHeading,
  CheckField,
  Panel,
  SavedNote,
  SaveBar,
  TextField,
} from "@/components/admin/AdminShell";
import { readContent } from "@/lib/content-store";

export const metadata = { title: "Guides — Private registry" };

export default async function GuidesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const { guides } = await readContent();
  return (
    <>
      <AdminHeading eyebrow="Writing" title="Guides" description="Each guide is a title that links to an existing page on the site." />
      <SavedNote saved={saved} />
      <div className="space-y-5">
        {guides.map((guide) => (
          <Panel key={guide.id}>
            <form action={saveGuideAction} className="grid gap-4 md:grid-cols-2">
              <CsrfField />
              <input type="hidden" name="id" value={guide.id} />
              <TextField label="Title" name="title" defaultValue={guide.title} />
              <TextField label="Link" name="href" defaultValue={guide.href} />
              <CheckField label="Published" name="published" defaultChecked={guide.published} />
              <SaveBar />
            </form>
            <form action={deleteGuideAction} className="mt-3">
              <CsrfField />
              <input type="hidden" name="id" value={guide.id} />
              <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Remove</button>
            </form>
          </Panel>
        ))}
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-headline)] text-2xl">Add a guide</h2>
          <form action={saveGuideAction} className="grid gap-4 md:grid-cols-2">
            <CsrfField />
            <TextField label="Title" name="title" />
            <TextField label="Link" name="href" defaultValue="/" />
            <CheckField label="Published" name="published" defaultChecked />
            <SaveBar label="Add guide" />
          </form>
        </Panel>
      </div>
    </>
  );
}

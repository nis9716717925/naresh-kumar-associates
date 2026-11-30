export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { redirect } from "next/navigation";
import { deleteAssociateAction, saveAssociateAction, uploadAssociatePhotoAction } from "@/app/admin/actions";
import {
  AdminHeading,
  CheckField,
  Panel,
  SavedNote,
  SaveBar,
  TextField,
} from "@/components/admin/AdminShell";
import { readSession } from "@/lib/auth";
import { readContent } from "@/lib/content-store";

export const metadata = { title: "Associates — Private registry" };

export default async function AssociatesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  if ((await readSession())?.role !== "principal") redirect("/admin");
  const query = await searchParams;
  const { associates } = await readContent();
  return (
    <>
      <AdminHeading
        eyebrow="People"
        title="Associates"
        description="Names and photographs only. Publishing an associate still requires the chamber switch that shows the menu item."
      />
      <SavedNote saved={query.saved} error={query.error} />
      <div className="space-y-5">
        {associates.map((associate) => (
          <Panel key={associate.id}>
            <form action={saveAssociateAction} className="grid gap-4 md:grid-cols-2">
              <CsrfField />
              <input type="hidden" name="id" value={associate.id} />
              <TextField label="Name" name="name" defaultValue={associate.name} />
              <TextField label="Photo path" name="imageSrc" defaultValue={associate.imageSrc} />
              <TextField label="Photo description" name="imageAlt" defaultValue={associate.imageAlt} />
              <div className="flex items-end">
                <CheckField label="Published" name="published" defaultChecked={associate.published} />
              </div>
              <SaveBar />
            </form>
            <form action={uploadAssociatePhotoAction} className="mt-4 flex flex-wrap items-end gap-3">
              <CsrfField />
              <input type="hidden" name="id" value={associate.id} />
              <label className="block">
                <span className="mb-1.5 block type-label-sm uppercase tracking-wider text-secondary">Replace photograph</span>
                <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="text-sm" />
              </label>
              <SaveBar label="Upload" />
            </form>
            <form action={deleteAssociateAction} className="mt-3">
              <CsrfField />
              <input type="hidden" name="id" value={associate.id} />
              <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Remove</button>
            </form>
          </Panel>
        ))}
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-headline)] text-2xl">Add an associate</h2>
          <form action={saveAssociateAction} className="grid gap-4 md:grid-cols-2">
            <CsrfField />
            <TextField label="Name" name="name" />
            <TextField label="Photo path" name="imageSrc" />
            <TextField label="Photo description" name="imageAlt" />
            <div className="flex items-end">
              <CheckField label="Published" name="published" defaultChecked />
            </div>
            <SaveBar label="Add associate" />
          </form>
        </Panel>
      </div>
    </>
  );
}

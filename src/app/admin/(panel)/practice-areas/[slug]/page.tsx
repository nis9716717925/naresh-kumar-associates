export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { deletePracticeAreaAction, savePracticeAreaAction } from "@/app/admin/actions";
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

export const metadata = { title: "Edit practice area — Private registry" };

export default async function EditPracticeAreaPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { slug } = await params;
  const { saved } = await searchParams;
  const area = slug === "new" ? null : (await readContent()).practiceAreas.find((item) => item.slug === slug);
  return (
    <>
      <AdminHeading eyebrow="Practice" title={area?.title || "New practice area"} />
      <SavedNote saved={saved} />
      <form action={savePracticeAreaAction}>
        <CsrfField />
        <Panel>
          <div className="grid gap-4">
            <TextField label="Title" name="title" defaultValue={area?.title} />
            <TextField label="Address slug" name="slug" defaultValue={area?.slug} />
            <TextField label="Category" name="category" defaultValue={area?.category} />
            <AreaField label="Summary" name="summary" defaultValue={area?.summary} />
            <TextField label="Statutes" name="statutes" defaultValue={area?.statutes} />
            <CheckField label="Featured on the homepage" name="featured" defaultChecked={area?.featured ?? true} />
            <CheckField label="Published" name="published" defaultChecked={area?.published ?? true} />
            <SaveBar />
          </div>
        </Panel>
      </form>
      {area && (
        <form action={deletePracticeAreaAction} className="mt-4">
          <CsrfField />
          <input type="hidden" name="slug" value={area.slug} />
          <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Delete this area</button>
        </form>
      )}
    </>
  );
}

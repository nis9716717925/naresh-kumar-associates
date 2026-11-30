export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { deleteFaqAction, saveFaqAction } from "@/app/admin/actions";
import {
  AdminHeading,
  AreaField,
  Panel,
  SavedNote,
  SaveBar,
  TextField,
} from "@/components/admin/AdminShell";
import { readContent } from "@/lib/content-store";

export const metadata = { title: "FAQs — Private registry" };

function FaqEditor({
  kind,
  title,
  items,
}: {
  kind: "site" | "legal";
  title: string;
  items: { id: string; question: string; answer: string }[];
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-[family-name:var(--font-headline)] text-2xl">{title}</h2>
      {items.map((item) => (
        <Panel key={item.id}>
          <form action={saveFaqAction} className="grid gap-4">
            <CsrfField />
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="id" value={item.id} />
            <TextField label="Question" name="question" defaultValue={item.question} />
            <AreaField label="Answer" name="answer" defaultValue={item.answer} />
            <SaveBar />
          </form>
          <form action={deleteFaqAction} className="mt-3">
            <CsrfField />
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="id" value={item.id} />
            <button type="submit" className="type-label-sm uppercase tracking-wider text-error">Remove</button>
          </form>
        </Panel>
      ))}
      <Panel>
        <form action={saveFaqAction} className="grid gap-4">
          <CsrfField />
          <input type="hidden" name="kind" value={kind} />
          <TextField label="New question" name="question" />
          <AreaField label="Answer" name="answer" />
          <SaveBar label="Add question" />
        </form>
      </Panel>
    </section>
  );
}

export default async function FaqsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const content = await readContent();
  return (
    <>
      <AdminHeading eyebrow="Writing" title="FAQs" description="The site FAQ explains how the portal works. The legal FAQ is general education." />
      <SavedNote saved={saved} />
      <div className="space-y-10">
        <FaqEditor kind="site" title="Site questions" items={content.siteFaq} />
        <FaqEditor kind="legal" title="Legal questions" items={content.legalFaq} />
      </div>
    </>
  );
}

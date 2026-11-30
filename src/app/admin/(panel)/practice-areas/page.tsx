export const instant = false;

import Link from "next/link";
import { AdminHeading, Panel } from "@/components/admin/AdminShell";
import { readContent } from "@/lib/content-store";

export const metadata = { title: "Practice areas — Private registry" };

export default async function PracticeAreasAdminPage() {
  const { practiceAreas } = await readContent();
  return (
    <>
      <AdminHeading eyebrow="Practice" title="Practice areas" description="Edit the public catalogue and choose what is featured on the homepage." />
      <Panel>
        <ul className="divide-y divide-[#eee6d8]">
          {practiceAreas.map((area) => (
            <li key={area.slug} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                <span className="block type-body-md">{area.title}</span>
                <span className="type-body-sm text-on-surface-variant">
                  {area.published ? "Published" : "Hidden"}
                  {area.featured ? " · Featured" : ""}
                </span>
              </span>
              <Link href={`/admin/practice-areas/${area.slug}`} className="type-label-sm uppercase tracking-wider text-secondary">Edit</Link>
            </li>
          ))}
        </ul>
      </Panel>
      <p className="mt-6">
        <Link href="/admin/practice-areas/new" className="type-label-sm uppercase tracking-wider text-primary">Add a practice area</Link>
      </p>
    </>
  );
}

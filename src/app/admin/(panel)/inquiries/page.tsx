export const instant = false;

import Link from "next/link";
import { AdminHeading, Panel } from "@/components/admin/AdminShell";
import { readInquiries } from "@/lib/content-store";

export const metadata = { title: "Inquiries — Private registry" };

export default async function InquiriesPage() {
  const inquiries = await readInquiries();
  return (
    <>
      <AdminHeading
        eyebrow="Desk"
        title="Inquiries"
        description="Every submission from the public form is kept here, including those sent without a description."
      />
      <Panel>
        {inquiries.length === 0 ? (
          <p className="type-body-sm text-on-surface-variant">The desk is clear.</p>
        ) : (
          <ul className="divide-y divide-[#eee6d8]">
            {inquiries.map((item) => (
              <li key={item.id}>
                <Link href={`/admin/inquiries/${item.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <span>
                    <span className="block type-body-md text-primary">{item.fullName}</span>
                    <span className="type-body-sm text-on-surface-variant">
                      {new Date(item.createdAt).toLocaleString("en-IN")} · {item.email}
                    </span>
                  </span>
                  <span className="type-label-sm uppercase tracking-wider text-secondary">{item.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

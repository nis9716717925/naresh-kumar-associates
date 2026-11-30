export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteInquiryAction, setInquiryStatusAction } from "@/app/admin/actions";
import { AdminHeading, Panel, SaveBar } from "@/components/admin/AdminShell";
import { readSession } from "@/lib/auth";
import { readInquiries } from "@/lib/content-store";

export const metadata = { title: "Inquiry — Private registry" };

export default async function InquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await readSession();
  const inquiry = (await readInquiries()).find((item) => item.id === id);
  if (!inquiry) notFound();
  const rows = [
    ["Name", inquiry.fullName],
    ["Designation", inquiry.designation || "—"],
    ["Email", inquiry.email],
    ["Phone", `${inquiry.countryCode} ${inquiry.phoneNumber}`],
    ["Forum", inquiry.forum || "—"],
    ["Preferred description", inquiry.preferredDescription || "Not provided"],
    ["Email delivery", inquiry.emailed ? "Sent" : "Recorded in this desk only"],
    ["Received", new Date(inquiry.createdAt).toLocaleString("en-IN")],
  ];

  return (
    <>
      <AdminHeading eyebrow="Inquiry" title={inquiry.fullName} />
      <Panel>
        <dl className="space-y-4">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="type-label-sm uppercase tracking-wider text-secondary">{label}</dt>
              <dd className="mt-1 whitespace-pre-wrap type-body-md text-primary">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          {(["new", "reviewed", "archived"] as const).map((status) => (
            <form key={status} action={setInquiryStatusAction}>
              <CsrfField />
              <input type="hidden" name="id" value={inquiry.id} />
              <input type="hidden" name="status" value={status} />
              <SaveBar label={status} />
            </form>
          ))}
          {session?.role === "principal" && (
            <form action={deleteInquiryAction}>
              <CsrfField />
              <input type="hidden" name="id" value={inquiry.id} />
              <button type="submit" className="rounded border border-error/40 px-5 py-2.5 type-label-sm uppercase tracking-wider text-error">
                Delete
              </button>
            </form>
          )}
        </div>
        <p className="mt-6">
          <Link href="/admin/inquiries" className="type-label-sm uppercase tracking-wider text-secondary">
            Back to the desk
          </Link>
        </p>
      </Panel>
    </>
  );
}

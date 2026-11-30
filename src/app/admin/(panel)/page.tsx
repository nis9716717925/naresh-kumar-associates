export const instant = false;

import Link from "next/link";
import { AdminHeading, Panel } from "@/components/admin/AdminShell";
import { readInquiries } from "@/lib/content-store";
import { getLive } from "@/lib/live";

export const metadata = { title: "Overview — Private registry" };

export default async function AdminHomePage() {
  const [live, inquiries] = await Promise.all([getLive(), readInquiries()]);
  const fresh = inquiries.filter((item) => item.status === "new").length;
  const stats = [
    { label: "New inquiries", value: String(fresh), href: "/admin/inquiries" },
    { label: "Published articles", value: String(live.articles.length), href: "/admin/articles" },
    { label: "Practice areas", value: String(live.practiceAreas.length), href: "/admin/practice-areas" },
    {
      label: "Associates on site",
      value: live.publicationFlags.associatesConfirmed ? String(live.associates.length) : "Hidden",
      href: "/admin/associates",
    },
  ];

  return (
    <>
      <AdminHeading
        eyebrow="Overview"
        title="Chambers at a glance"
        description="Control the public registry, the inquiry desk, and the material published under Rule 36."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Panel>
              <p className="type-label-sm uppercase tracking-wider text-secondary">{stat.label}</p>
              <p className="mt-3 font-[family-name:var(--font-headline)] text-3xl">{stat.value}</p>
            </Panel>
          </Link>
        ))}
      </div>
      <div className="mt-8">
        <Panel>
          <h2 className="font-[family-name:var(--font-headline)] text-2xl">Recent inquiries</h2>
          {inquiries.length === 0 ? (
            <p className="mt-3 type-body-sm text-on-surface-variant">No inquiries have been received.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#eee6d8]">
              {inquiries.slice(0, 6).map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="type-body-md text-primary">{item.fullName}</p>
                    <p className="type-body-sm text-on-surface-variant">
                      {item.countryCode} {item.phoneNumber} · {item.status}
                    </p>
                  </div>
                  <Link href={`/admin/inquiries/${item.id}`} className="type-label-sm uppercase tracking-wider text-secondary">
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

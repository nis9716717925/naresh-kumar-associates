import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { readSession } from "@/lib/auth";

export const metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await readSession();
  if (!session) redirect("/admin/login");
  return (
    <AdminShell email={session.email} role={session.role}>
      {children}
    </AdminShell>
  );
}

export const instant = false;

import { revokeAllAction, saveClerkAction, updatePasswordAction } from "@/app/admin/actions";
import { CsrfField } from "@/components/admin/CsrfField";
import { AdminHeading, CheckField, Panel, SaveBar, TextField } from "@/components/admin/AdminShell";
import { readAudit } from "@/lib/audit";
import { listDirectory, readSession } from "@/lib/auth";

export const metadata = { title: "Access — Private registry" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const session = await readSession();
  const directory = session?.role === "principal" ? await listDirectory() : [];
  const clerk = directory.find((user) => user.role === "clerk");
  const audit = session?.role === "principal" ? (await readAudit()).slice(0, 20) : [];
  const note =
    query.saved === "1"
      ? "Password updated. Other devices have been signed out."
      : query.saved === "clerk"
        ? "The clerk account has been updated."
        : "";
  const error =
    query.error === "clerk"
      ? "The clerk could not be saved. Use a different email and a password of at least 12 characters."
      : query.error
        ? "The password was not changed. Check the current password and use at least 12 characters."
        : "";

  return (
    <>
      <AdminHeading
        eyebrow="Security"
        title="Access"
        description="Sessions last 8 hours. A new password, or signing out everywhere, ends the other sessions for this account."
      />
      {note && (
        <p className="mb-6 rounded border border-[#d7c4a3] bg-[#fbf6ec] px-4 py-3 type-body-sm text-primary">
          {note}
        </p>
      )}
      {error && (
        <p className="mb-6 rounded border border-error/30 bg-white px-4 py-3 type-body-sm text-error" role="alert">
          {error}
        </p>
      )}
      <div className="grid gap-6">
        <form action={updatePasswordAction}>
          <CsrfField />
          <Panel>
            <h2 className="mb-4 font-[family-name:var(--font-headline)] text-2xl">Password</h2>
            <CsrfField />
            <div className="grid max-w-md gap-4">
              <label className="block">
                <span className="mb-1.5 block type-label-sm uppercase tracking-wider text-secondary">Current password</span>
                <input name="current" type="password" autoComplete="current-password" required className="w-full rounded border border-[#ddd4c4] bg-white px-3 py-2.5 text-sm" />
              </label>
              <label className="block">
                <span className="mb-1.5 block type-label-sm uppercase tracking-wider text-secondary">New password</span>
                <input name="next" type="password" autoComplete="new-password" minLength={12} required className="w-full rounded border border-[#ddd4c4] bg-white px-3 py-2.5 text-sm" />
              </label>
              <SaveBar label="Update password" />
            </div>
          </Panel>
        </form>
        <form action={revokeAllAction}>
          <CsrfField />
          <Panel>
            <h2 className="mb-2 font-[family-name:var(--font-headline)] text-2xl">Every device</h2>
            <p className="mb-4 type-body-sm text-on-surface-variant">
              Ends this account on every browser, including this one.
            </p>
            <CsrfField />
            <SaveBar label="Sign out everywhere" />
          </Panel>
        </form>
        {session?.role === "principal" && (
          <form action={saveClerkAction}>
            <CsrfField />
            <Panel>
              <h2 className="mb-2 font-[family-name:var(--font-headline)] text-2xl">Clerk</h2>
              <p className="mb-4 type-body-sm text-on-surface-variant">
                A clerk can work the inquiry desk and the editorial pages, and can change only their own password. Chamber details, associates, inquiry deletion, and this clerk control stay with the principal.
              </p>
              <CsrfField />
              <div className="grid max-w-md gap-4">
                <TextField label="Email" name="email" defaultValue={clerk?.email ?? ""} type="email" />
                <TextField label="Password" name="password" type="password" />
                <CheckField label="Disable this clerk" name="disabled" defaultChecked={Boolean(clerk?.disabled)} />
                <SaveBar label={clerk ? "Update clerk" : "Create clerk"} />
              </div>
            </Panel>
          </form>
        )}
        {session?.role === "principal" && (
          <Panel>
            <h2 className="mb-4 font-[family-name:var(--font-headline)] text-2xl">Recent record</h2>
            {audit.length === 0 ? (
              <p className="type-body-sm text-on-surface-variant">No administrative actions have been recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {audit.map((entry) => (
                  <li key={`${entry.at}-${entry.action}-${entry.target}`} className="border-b border-[#e4dccb] pb-3">
                    <p className="type-body-sm text-primary">
                      {entry.action} · {entry.target}
                    </p>
                    <p className="type-body-sm text-on-surface-variant">
                      {entry.email} · {new Date(entry.at).toLocaleString("en-IN")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}

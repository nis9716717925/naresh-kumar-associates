import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/admin/actions";
import { ensureAdmin, readSession } from "@/lib/auth";

export const metadata = {
  title: "Private access",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await readSession()) redirect("/admin");
  const configured = Boolean(await ensureAdmin());
  const { error } = await searchParams;
  const csrf = (await headers()).get("x-login-csrf") ?? "";
  const message =
    error === "rate" || error === "locked"
      ? "Too many attempts. This entrance is locked for 15 minutes."
      : error === "forbidden"
        ? "The sign-in request was rejected."
        : error
          ? "The email or password was not accepted."
          : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 py-16 text-[#f7f1e6]">
      <div className="w-full max-w-md">
        <p className="type-label-sm uppercase tracking-[0.22em] text-[#d7c4a3]">
          Naresh Kumar & Associates
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-headline)] text-4xl">
          Private access
        </h1>
        <p className="mt-3 type-body-sm text-white/65">
          Chamber registry for the principal. This entrance is not part of the public site.
        </p>
        {configured ? (
          <form action={loginAction} className="mt-8 space-y-4">
            <input type="hidden" name="csrf" value={csrf} />
            {message && (
              <p className="rounded border border-[#d7c4a3]/40 px-3 py-2 type-body-sm text-[#f3d7d7]" role="alert">
                {message}
              </p>
            )}
            <label className="block">
              <span className="mb-1.5 block type-label-sm uppercase tracking-wider text-[#d7c4a3]">
                Email
              </span>
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
                className="w-full rounded border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d7c4a3]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block type-label-sm uppercase tracking-wider text-[#d7c4a3]">
                Password
              </span>
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="w-full rounded border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d7c4a3]"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded bg-[#f7f1e6] px-4 py-3 type-label-sm uppercase tracking-wider text-[#07111f]"
            >
              Enter
            </button>
          </form>
        ) : (
          <p className="mt-8 type-body-sm leading-relaxed text-white/70">
            Access is not configured. Set ADMIN_EMAIL and a password of at least 12 characters in the server environment, then reload this page.
          </p>
        )}
      </div>
    </main>
  );
}

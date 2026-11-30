import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { CsrfField } from "@/components/admin/CsrfField";
import type { Role } from "@/lib/auth";

const links: { href: string; label: string; role: "any" | "principal" }[] = [
  { href: "/admin", label: "Overview", role: "any" },
  { href: "/admin/inquiries", label: "Inquiries", role: "any" },
  { href: "/admin/chamber", label: "Chamber", role: "principal" },
  { href: "/admin/associates", label: "Associates", role: "principal" },
  { href: "/admin/practice-areas", label: "Practice areas", role: "any" },
  { href: "/admin/forums", label: "Forums", role: "any" },
  { href: "/admin/articles", label: "Articles", role: "any" },
  { href: "/admin/updates", label: "Law updates", role: "any" },
  { href: "/admin/news", label: "News", role: "any" },
  { href: "/admin/guides", label: "Guides", role: "any" },
  { href: "/admin/faqs", label: "FAQs", role: "any" },
  { href: "/admin/account", label: "Access", role: "any" },
];

export function AdminShell({
  email,
  role,
  children,
}: {
  email: string;
  role: Role;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f4f0e8] text-primary lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="border-b border-white/10 bg-[#07111f] text-[#f7f1e6] lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="px-6 py-6">
          <p className="type-label-sm uppercase tracking-[0.22em] text-[#d7c4a3]">
            Private registry
          </p>
          <p className="mt-2 font-[family-name:var(--font-headline)] text-2xl leading-tight">
            Naresh Kumar
          </p>
          <p className="mt-1 type-body-sm text-white/60">Chambers administration</p>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-8">
          {links
            .filter((link) => link.role === "any" || role === "principal")
            .map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 rounded px-3 py-2 type-label-sm uppercase tracking-wider text-white/75 hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between gap-4 border-b border-[#e4dccb] bg-[#fbf8f2] px-5 py-4 sm:px-8">
          <p className="truncate type-body-sm text-on-surface-variant">
            {email}
            <span className="ml-2 uppercase tracking-wider text-secondary">
              {role === "principal" ? "Principal" : "Clerk"}
            </span>
          </p>
          <form action={logoutAction}>
            <CsrfField />
            <button
              type="submit"
              className="type-label-sm uppercase tracking-wider text-primary hover:text-secondary"
            >
              Sign out
            </button>
          </form>
        </header>
        <div className="px-5 py-8 sm:px-8 sm:py-10">{children}</div>
      </div>
    </div>
  );
}

export function AdminHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 max-w-3xl">
      <p className="type-label-sm uppercase tracking-[0.18em] text-secondary">{eyebrow}</p>
      <h1 className="mt-2 font-[family-name:var(--font-headline)] text-3xl text-primary sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 type-body-md text-on-surface-variant">{description}</p>
      )}
    </div>
  );
}

export function SavedNote({ saved, error }: { saved?: string; error?: string }) {
  if (saved) {
    return (
      <p className="mb-6 rounded border border-[#d7c4a3] bg-[#fbf6ec] px-4 py-3 type-body-sm text-primary">
        Saved. The public site now uses this version.
      </p>
    );
  }
  if (error) {
    return (
      <p className="mb-6 rounded border border-error/30 bg-white px-4 py-3 type-body-sm text-error" role="alert">
        That change could not be saved. Check the fields and try again.
      </p>
    );
  }
  return null;
}

const control =
  "w-full rounded border border-[#ddd4c4] bg-white px-3 py-2.5 text-sm text-primary outline-none focus:border-secondary";

export function TextField({
  label,
  name,
  defaultValue = "",
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block type-label-sm uppercase tracking-wider text-secondary">
        {label}
      </span>
      <input className={control} name={name} type={type} defaultValue={defaultValue} />
    </label>
  );
}

export function AreaField({
  label,
  name,
  defaultValue = "",
  rows = 4,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block type-label-sm uppercase tracking-wider text-secondary">
        {label}
      </span>
      <textarea className={control} name={name} rows={rows} defaultValue={defaultValue} />
      {hint && <span className="mt-1 block type-body-sm text-on-surface-variant">{hint}</span>}
    </label>
  );
}

export function CheckField({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-3 type-body-sm text-primary">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-[#07111f]"
      />
      {label}
    </label>
  );
}

export function SaveBar({ label = "Save" }: { label?: string }) {
  return (
    <button
      type="submit"
      className="rounded bg-[#07111f] px-5 py-2.5 type-label-sm uppercase tracking-wider text-white hover:bg-[#1a2744]"
    >
      {label}
    </button>
  );
}

export function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded border border-[#e4dccb] bg-white p-5 shadow-[0_12px_40px_rgba(7,17,31,0.04)] sm:p-6">
      {children}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { mainNav } from "@/lib/site";
import { NkaLogo } from "@/components/brand/NkaLogo";
import { Button } from "@/components/ui/Button";

export function SiteHeader({
  showAssociates = false,
  practiceName,
  descriptor,
}: {
  showAssociates?: boolean;
  practiceName?: string;
  descriptor?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const drawerId = useId();

  const visibleNav = mainNav.filter((item) =>
    item.href === "/associates" ? showAssociates : true,
  );

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="relative sticky top-0 z-40 w-full border-b border-outline-variant/30 bg-surface/95 backdrop-blur-sm">
      <div className="container-site relative flex min-h-16 items-center py-2.5 pr-14 sm:min-h-20 sm:py-0 xl:gap-6 xl:pr-0">
        <div className="min-w-0 flex-1">
          <NkaLogo practiceName={practiceName} descriptor={descriptor} />
        </div>

        <nav
          className="hidden shrink-0 items-center gap-5 xl:flex xl:gap-7"
          aria-label="Main navigation"
        >
          {visibleNav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" &&
                pathname.startsWith(
                  item.href.split("/").slice(0, 2).join("/") || item.href,
                ));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap border-b pb-0.5 type-label-md transition-colors ${
                  active
                    ? "border-secondary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 xl:block">
          <Button href="#inquiry" variant="primary" className="px-4 py-2">
            Inquire
          </Button>
        </div>

        {/* Mobile menu control — absolutely centered to the header row */}
        <button
          type="button"
          className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded border border-outline-variant/40 text-primary hover:bg-surface-container-low active:bg-surface-container sm:right-6 xl:hidden"
          aria-expanded={open}
          aria-controls={drawerId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          {open ? (
            <span className="relative block h-[14px] w-[14px]" aria-hidden>
              <span className="absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 rotate-45 bg-current" />
              <span className="absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 -rotate-45 bg-current" />
            </span>
          ) : (
            <span
              className="flex h-[12px] w-[14px] flex-col justify-between"
              aria-hidden
            >
              <span className="block h-[1.5px] w-full bg-current" />
              <span className="block h-[1.5px] w-full bg-current" />
              <span className="block h-[1.5px] w-full bg-current" />
            </span>
          )}
        </button>
      </div>

      {open && (
        <div
          id={drawerId}
          className="absolute inset-x-0 top-full z-50 max-h-[min(70vh,32rem)] overflow-y-auto border-t border-outline-variant/30 bg-surface shadow-lg xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav className="container-site flex flex-col py-2" aria-label="Mobile">
            {visibleNav.map((item) => (
              <div key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center rounded px-1 type-label-md text-on-surface-variant hover:bg-surface-container-low hover:px-3 hover:text-primary active:bg-surface-container"
                >
                  {item.label}
                </Link>
                {item.children?.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded pl-4 type-body-sm text-on-surface-variant hover:bg-surface-container-low hover:px-4 hover:text-primary active:bg-surface-container"
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="mt-1 border-t border-outline-variant/30 px-1 pt-3 pb-2">
              <Button
                href="#inquiry"
                variant="primary"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                Inquire
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

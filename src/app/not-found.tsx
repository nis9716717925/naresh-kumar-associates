import { NkaLogo } from "@/components/brand/NkaLogo";
import { Button } from "@/components/ui/Button";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Page not found",
  "The requested page could not be located on the Naresh Kumar & Associates portal.",
  "/404",
);

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-[#07111f] px-4 py-16 text-[#f7f1e6]">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center">
        <NkaLogo inverted />
        <p className="mt-10 type-label-sm uppercase tracking-[0.22em] text-[#d7c4a3]">
          Error 404
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-headline)] text-4xl text-[#f7f1e6] sm:text-5xl">
          Page not located
        </h1>
        <p className="mt-4 max-w-lg type-body-md leading-relaxed text-white/70">
          This address is not part of the chamber portal. Return to the home page, or open the sitemap to find a published page.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href="/" variant="surface" className="w-full sm:w-auto">
            Return home
          </Button>
          <Button href="/sitemap" variant="outline" className="w-full sm:w-auto">
            View sitemap
          </Button>
        </div>
      </div>
    </main>
  );
}

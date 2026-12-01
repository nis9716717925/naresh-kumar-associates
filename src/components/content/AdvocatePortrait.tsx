import Image from "next/image";
import { siteConfig } from "@/lib/site";

type AdvocatePortraitProps = {
  className?: string;
  tone?: "default" | "light";
  priority?: boolean;
  sizes?: string;
};

export function AdvocatePortrait({
  className = "",
  tone = "default",
  priority = false,
  sizes = "(min-width: 1024px) 280px, 70vw",
}: AdvocatePortraitProps) {
  const captionClass =
    tone === "light"
      ? "text-surface/80"
      : "text-on-surface-variant";
  const frameClass =
    tone === "light"
      ? "border-surface/25 bg-primary"
      : "border-outline-variant/40 bg-surface-container-low";

  return (
    <figure className={className}>
      <div className={`relative aspect-[3/4] overflow-hidden rounded border ${frameClass}`}>
        <Image
          src={siteConfig.portraitSrc}
          alt={siteConfig.portraitAlt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover object-[center_16%]"
        />
      </div>
      <figcaption className={`mt-2.5 text-center type-label-sm leading-snug lg:text-left ${captionClass}`}>
        {siteConfig.advocateName}
        <span className="mt-0.5 block font-normal normal-case tracking-normal">
          {siteConfig.proprietorLabel}, {siteConfig.practiceName}
        </span>
      </figcaption>
    </figure>
  );
}

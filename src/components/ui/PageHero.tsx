import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  media?: ReactNode;
  withImage?: boolean;
  compact?: boolean;
};

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  media,
  withImage = false,
  compact = false,
}: PageHeroProps) {
  if (withImage) {
    return (
      <section className="relative flex w-full items-center overflow-hidden border-b border-outline-variant/30 bg-primary">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,#1a2744_0%,#04122e_58%)]" aria-hidden>
          <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#8b7355]/25 to-transparent" />
        </div>
        <div className="container-site relative z-10 py-10 sm:py-12 lg:py-14">
          <div
            className={
              media
                ? "grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14"
                : undefined
            }
          >
            <HeroContent
              eyebrow={eyebrow}
              title={title}
              description={description}
              light
              wide={!media}
            >
              {children}
            </HeroContent>
            {media}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`w-full border-b border-outline-variant/30 bg-surface-container-low ${compact ? "py-7 sm:py-9" : "py-8 sm:py-11"}`}
    >
      <div className="container-site">
        <HeroContent
          eyebrow={eyebrow}
          title={title}
          description={description}
        >
          {children}
        </HeroContent>
      </div>
    </section>
  );
}

function HeroContent({
  eyebrow,
  title,
  description,
  children,
  light = false,
  wide = false,
}: PageHeroProps & { light?: boolean; wide?: boolean }) {
  const titleClass = light
    ? "type-headline-xl text-surface"
    : "type-headline-lg text-primary";
  const descClass = light
    ? "type-body-lg font-light text-inverse-on-surface/90"
    : "type-body-md text-on-surface-variant";

  return (
    <div className={wide ? "max-w-none" : "max-w-3xl"}>
      {eyebrow && (
        <span
          className={`mb-2 block type-label-sm uppercase tracking-widest sm:mb-3 ${light ? "text-secondary-fixed" : "text-secondary"}`}
        >
          {eyebrow}
        </span>
      )}
      <h1 className={`mb-3 leading-tight tracking-tight break-words sm:mb-4 ${titleClass}`}>
        {title}
      </h1>
      {description && (
        <p className={`mb-5 max-w-3xl leading-relaxed sm:mb-6 ${descClass}`}>
          {description}
        </p>
      )}
      {children}
    </div>
  );
}

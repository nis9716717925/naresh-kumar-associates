import Image from "next/image";
import Link from "next/link";

type NkaLogoProps = {
  href?: string;
  className?: string;
  showText?: boolean;
  /** Use on dark backgrounds (footer) */
  inverted?: boolean;
  practiceName?: string;
  descriptor?: string;
};

export function NkaLogo({
  href = "/",
  className = "",
  inverted = false,
}: NkaLogoProps) {
  const image = (
    <Image
      src="/images/logo-youradvocates.png"
      alt="YourAdvocates.in — Advocates & Solicitors"
      width={1000}
      height={268}
      priority={!inverted}
      className="h-10 w-auto max-w-full sm:h-14"
    />
  );

  const content = inverted ? (
    <span
      className={`inline-flex max-w-full rounded-md bg-[#fbf9f6] px-3 py-2 ${className}`}
    >
      {image}
    </span>
  ) : (
    <span className={`inline-flex max-w-full min-w-0 ${className}`}>{image}</span>
  );

  if (!href) return content;
  return (
    <Link
      href={href}
      className="inline-flex max-w-[calc(100%-0.25rem)] min-w-0 items-center transition-opacity hover:opacity-90"
      aria-label="YourAdvocates.in"
    >
      {content}
    </Link>
  );
}

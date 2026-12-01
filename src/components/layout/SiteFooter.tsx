import Link from "next/link";
import { footerNav, mainNav } from "@/lib/site";
import { getLive } from "@/lib/live";
import { NkaLogo } from "@/components/brand/NkaLogo";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SocialLinks } from "@/components/content/SocialLinks";
import { WhatsAppLink } from "@/components/content/WhatsAppLink";
import { displayValue } from "@/lib/site";

export async function SiteFooter() {
  const { siteConfig, publicationFlags } = await getLive();
  const email = displayValue(siteConfig.email);
  const nav = mainNav.filter((item) =>
    item.href === "/associates" ? publicationFlags.associatesConfirmed : true,
  );

  return (
    <footer className="mt-auto w-full border-t border-outline-variant/40 bg-primary text-on-primary">
      <div className="container-site py-10 pb-24 sm:py-12 sm:pb-16 lg:pb-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <NkaLogo
              inverted
              practiceName={siteConfig.practiceName}
              descriptor={siteConfig.professionalDescriptor}
            />
            <p className="mt-3 type-label-sm uppercase tracking-widest text-secondary-fixed/90">
              {siteConfig.practiceStructure} · {siteConfig.logoInitials}
            </p>
            <p className="mt-4 max-w-sm type-body-sm leading-relaxed text-inverse-on-surface/75">
              Informational portal for {siteConfig.advocateName},{" "}
              {siteConfig.principalTitle} ({siteConfig.practiceStructure}).{" "}
              {siteConfig.structureDisclaimer}
            </p>
            <SocialLinks className="mt-5 [&_p]:text-secondary-fixed [&_a]:text-inverse-on-surface/85" />
          </div>

          <div className="lg:col-span-2">
            <h2 className="mb-4 type-label-sm uppercase tracking-widest text-secondary-fixed">
              Navigate
            </h2>
            <nav className="flex flex-col gap-2.5" aria-label="Footer primary">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="type-body-sm text-inverse-on-surface/85 transition-colors hover:text-surface"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/qualifications"
                className="type-body-sm text-inverse-on-surface/85 transition-colors hover:text-surface"
              >
                Qualifications
              </Link>
              <Link
                href="/experience"
                className="type-body-sm text-inverse-on-surface/85 transition-colors hover:text-surface"
              >
                Experience
              </Link>
            </nav>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mb-4 type-label-sm uppercase tracking-widest text-secondary-fixed">
              Legal &amp; Policies
            </h2>
            <nav className="flex flex-col gap-2.5" aria-label="Footer legal">
              {footerNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="type-body-sm text-inverse-on-surface/85 transition-colors hover:text-surface"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <h2 className="mb-4 type-label-sm uppercase tracking-widest text-secondary-fixed">
              Chambers
            </h2>
            <ul className="space-y-3 type-body-sm text-inverse-on-surface/85">
              <li className="flex items-start gap-2">
                <MaterialIcon
                  name="location_on"
                  className="mt-0.5 shrink-0 text-base text-secondary-fixed"
                />
                <span className="break-words">{siteConfig.chamberAddress}</span>
              </li>
              <li className="flex items-start gap-2">
                <MaterialIcon
                  name="call"
                  className="mt-0.5 shrink-0 text-base text-secondary-fixed"
                />
                <a
                  href={siteConfig.mobileTel}
                  className="break-words underline-offset-2 hover:underline"
                >
                  {siteConfig.mobile}
                </a>
              </li>
              {email?.includes("@") && (
                <li className="flex items-start gap-2">
                  <MaterialIcon
                    name="mail"
                    className="mt-0.5 shrink-0 text-base text-secondary-fixed"
                  />
                  <a
                    href={`mailto:${email}`}
                    className="break-words underline-offset-2 hover:underline"
                  >
                    {email}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2">
                <MaterialIcon
                  name="call"
                  className="mt-0.5 shrink-0 text-base text-secondary-fixed"
                />
                <a
                  href={siteConfig.officePhoneTel}
                  className="break-words underline-offset-2 hover:underline"
                >
                  {siteConfig.officePhone}
                </a>
              </li>
            </ul>
            <div className="mt-5 flex flex-col gap-2 sm:items-start">
              <Link
                href="#inquiry"
                className="inline-flex w-full items-center justify-center rounded bg-surface px-4 py-2.5 type-label-sm uppercase tracking-wider text-primary transition-colors hover:bg-secondary-fixed sm:w-auto"
              >
                Inquire
              </Link>
              <WhatsAppLink className="w-full border-outline-variant/40 bg-transparent text-surface hover:border-secondary-fixed sm:w-auto [&_.material-symbols-outlined]:text-secondary-fixed" />
            </div>
          </div>
        </div>

        <div className="mt-8 rounded border border-outline-variant/30 bg-primary-container/70 p-4 sm:p-5">
          <p className="type-label-sm uppercase tracking-widest text-secondary-fixed">
            BCI Rule 36 notice
          </p>
          <p className="mt-2 type-body-sm leading-relaxed text-inverse-on-surface/85">
            This website is strictly informational and non-promotional. It does
            not constitute advertisement or solicitation of professional work
            under the Advocates Act, 1961 and Bar Council of India Rules.
            Intended domain: {siteConfig.domain}.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-outline-variant/25 pt-5 pr-16 sm:flex-row sm:items-center sm:justify-between">
          <p className="break-words type-body-sm leading-relaxed text-inverse-on-surface/70">
            © {siteConfig.copyrightYear} {siteConfig.practiceName}. {siteConfig.advocateName},{" "}
            {siteConfig.principalTitle}.
          </p>
          <p className="type-label-sm uppercase tracking-wider text-inverse-on-surface/55">
            Educational · Non-solicitation · India
          </p>
        </div>
      </div>
    </footer>
  );
}

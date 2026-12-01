import { AdvocatePortrait } from "@/components/content/AdvocatePortrait";
import { ProseSection } from "@/components/content/ProseSection";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { displayValue } from "@/lib/site";
import { getLive } from "@/lib/live";

export const metadata = createPageMetadata(
  "Advocate Profile",
  "Informational profile for Advocate Naresh Kumar — Individual Practice.",
  "/profile",
);

export default async function ProfilePage() {
  const { siteConfig } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Profile"
        title="Advocate Profile"
        description="Standing, enrolment, and chamber information for informational reference."
      />
      <Section>
        <ProfileGrid siteConfig={siteConfig} />
      </Section>
    </>
  );
}

function ProfileGrid({
  siteConfig,
}: {
  siteConfig: Awaited<ReturnType<typeof getLive>>["siteConfig"];
}) {
  const rows: { label: string; value: string; href?: string }[] = [
    { label: "Practice structure", value: siteConfig.practiceStructure },
    { label: "Public branding", value: siteConfig.practiceName },
    { label: "Name", value: siteConfig.advocateName },
    { label: "Designation", value: siteConfig.principalTitle },
    {
      label: "Role",
      value: `${siteConfig.proprietorLabel}, ${siteConfig.practiceName}`,
    },
    { label: "Bar Council enrolment", value: siteConfig.barEnrolment },
    { label: "Bar Council", value: siteConfig.barCouncil },
    {
      label: "Bar Association membership",
      value: siteConfig.barAssociations.join("; "),
    },
    {
      label: "Academic qualifications",
      value: siteConfig.qualifications.join("; "),
    },
    { label: "Professional experience", value: siteConfig.yearsOfPracticeLabel },
    { label: "Chamber address", value: siteConfig.chamberAddress },
    { label: "Registered office", value: siteConfig.registeredOfficeAddress },
    {
      label: "Personal contact 1",
      value: siteConfig.mobile,
      href: siteConfig.mobileTel,
    },
    {
      label: "Personal contact 2",
      value: siteConfig.additionalMobile,
      href: siteConfig.additionalMobileTel,
    },
    {
      label: "Office telephone",
      value: siteConfig.officePhone,
      href: siteConfig.officePhoneTel,
    },
    ...(displayValue(siteConfig.email)
      ? [{ label: "Primary email", value: siteConfig.email }]
      : []),
    ...(displayValue(siteConfig.infoEmail)
      ? [{ label: "Secondary email (info@)", value: siteConfig.infoEmail }]
      : []),
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
      <AdvocatePortrait className="mx-auto w-full max-w-xs sm:max-w-sm lg:sticky lg:top-24 lg:mx-0 lg:max-w-none" />
      <div className="grid gap-4">
        <div className="rounded border border-outline-variant/40 bg-surface-container-low p-5 sm:p-6">
        <h2 className="mb-2 type-headline-sm text-primary">Publication note</h2>
        <p className="type-body-sm text-on-surface-variant">
          Enrolment and association particulars are published as informational
          standing. No awards, case results, or promotional claims are published.
        </p>
        </div>
        <ProseSection title="Registry particulars">
        <p className="type-body-sm text-on-surface-variant">
          {siteConfig.structureDisclaimer}
        </p>
        <dl className="grid gap-x-8 sm:grid-cols-2">
            {rows.map((row) => (
              <div
                key={row.label}
                className="border-b border-outline-variant/20 pb-3"
              >
                <dt className="type-label-sm uppercase text-secondary">
                  {row.label}
                </dt>
                <dd className="mt-1 type-body-md text-primary">
                  {row.href ? (
                    <a
                      href={row.href}
                      className="underline-offset-2 hover:underline"
                    >
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </ProseSection>
      </div>
    </div>
  );
}

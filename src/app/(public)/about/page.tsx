import { AdvocatePortrait } from "@/components/content/AdvocatePortrait";
import { BciDisclaimerBox } from "@/components/content/BciDisclaimerBox";
import { ProseSection } from "@/components/content/ProseSection";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { getLive } from "@/lib/live";

export const metadata = createPageMetadata(
  "About",
  "About Advocate Naresh Kumar — Individual Practice under Naresh Kumar & Associates branding.",
  "/about",
);

export default async function AboutPage() {
  const { siteConfig } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="About"
        title={siteConfig.practiceName}
        description={`${siteConfig.advocateName}, ${siteConfig.principalTitle} and ${siteConfig.proprietorLabel.toLowerCase()} — ${siteConfig.practiceStructure}. ${siteConfig.yearsOfPracticeLabel}. This page provides informational material only and does not solicit work.`}
      />
      <Section>
        <div className="grid items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
          <AdvocatePortrait className="mx-auto w-full max-w-xs sm:max-w-sm lg:mx-0 lg:max-w-none" />
          <div className="grid gap-8 lg:grid-cols-2">
            <ProseSection title="Practice identity">
            <p>
              {siteConfig.advocateName} is the {siteConfig.proprietorLabel.toLowerCase()} of{" "}
              {siteConfig.practiceName} and of this informational portal. This
              site presents that name as public-facing branding for his
              Individual Practice. {siteConfig.structureDisclaimer}
            </p>
            <p>
              Enrolment: {siteConfig.barEnrolment} ({siteConfig.barCouncil}).
              Academic qualifications: {siteConfig.qualifications.join("; ")}.
              Professional experience: {siteConfig.yearsOfPracticeLabel}.
            </p>
            </ProseSection>
            <ProseSection title="Regulatory framework">
              <p>
                Rule 36 of the Bar Council of India Rules restricts advertising and
                solicitation. This site is structured as an informational resource
                regarding statutory forums and subject-matter compendia.
              </p>
              <p>
                Users should consult independent counsel for case-specific guidance.
              </p>
            </ProseSection>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/profile" variant="ghost">
            View profile
          </Button>
          <Button href="/experience" variant="ghost">
            Experience
          </Button>
          <Button href="/practice-areas" variant="ghost">
            Practice areas
          </Button>
        </div>
        <div className="mt-6">
          <BciDisclaimerBox />
        </div>
      </Section>
    </>
  );
}

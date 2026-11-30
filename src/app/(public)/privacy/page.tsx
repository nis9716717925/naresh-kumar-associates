import { ProseSection } from "@/components/content/ProseSection";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata(
  "Privacy Policy",
  "Informational privacy policy for enquiry processing.",
  "/privacy",
);

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Privacy Policy"
        description="How administrative enquiry data may be processed on this informational portal."
      />
      <Section>
        <div className="space-y-6">
          <ProseSection title="Data collected">
            <p>
              When you submit an inquiry form, we may process your name,
              organisation, email, phone number (including country code),
              selected forum, and any description you choose to provide. That
              information is used only to respond to the inquiry.
            </p>
          </ProseSection>
          <ProseSection title="Purpose and retention">
            <p>
              Data is not sold or used for marketing. Inquiry records are kept
              only for as long as needed to respond and for a reasonable
              administrative period afterwards, and are then deleted.
            </p>
          </ProseSection>
          <ProseSection title="Your rights">
            <p>
              You may ask to access, correct, or delete the personal information
              submitted through the inquiry form by contacting the chamber
              through the contact details on this website.
            </p>
          </ProseSection>
        </div>
      </Section>
    </>
  );
}
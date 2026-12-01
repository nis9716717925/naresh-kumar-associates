import type { ReactNode } from "react";
import { SocialLinks } from "@/components/content/SocialLinks";
import { WhatsAppLink } from "@/components/content/WhatsAppLink";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { createPageMetadata } from "@/lib/metadata";
import { displayValue } from "@/lib/site";
import { getLive } from "@/lib/live";

export const metadata = createPageMetadata(
  "Contact Us",
  "Chamber registry and administrative enquiry channel for Advocate Naresh Kumar.",
  "/contact",
);

export default async function ContactPage() {
  const { siteConfig } = await getLive();
  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Official Chambers Registry"
        description="Administrative communications and procedural enquiries. Use the inquiry form on this page. Do not send confidential litigation strategy through the form."
      />
      <Section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ContactRow
              icon="person"
              title="Advocate"
              text={`${siteConfig.advocateName} — ${siteConfig.practiceStructure}`}
            />
            <ContactRow
              icon="location_on"
              title="Chamber address"
              text={siteConfig.chamberAddress}
            />
            <ContactRow
              icon="home"
              title="Registered office"
              text={siteConfig.registeredOfficeAddress}
            />
            {displayValue(siteConfig.email) && (
              <EmailRow
                title="Primary email"
                value={siteConfig.email}
                confirmed={siteConfig.emailConfirmed}
              />
            )}
            {displayValue(siteConfig.infoEmail) && (
              <EmailRow
                title="Secondary email (info@)"
                value={siteConfig.infoEmail}
                confirmed={siteConfig.infoEmailConfirmed}
              />
            )}
            <ContactLinkRow
              icon="call"
              title="Personal contact 1"
              href={siteConfig.mobileTel}
              label={siteConfig.mobile}
            />
            <ContactLinkRow
              icon="call"
              title="Personal contact 2"
              href={siteConfig.additionalMobileTel}
              label={siteConfig.additionalMobile}
            />
            <ContactLinkRow
              icon="phone_in_talk"
              title="Office telephone"
              href={siteConfig.officePhoneTel}
              label={siteConfig.officePhone}
              note={displayValue(siteConfig.officePhoneNote) ?? undefined}
            />
            <div className="sm:col-span-2">
              <WhatsAppLink variant="row" />
            </div>
            {displayValue(siteConfig.officeHours) && (
              <ContactRow
                icon="schedule"
                title="Office hours"
                text={siteConfig.officeHours}
              />
            )}
            <div className="sm:col-span-2">
              <SocialLinks />
            </div>
            <div className="sm:col-span-2">
              <MapNote address={siteConfig.chamberAddress} />
            </div>
            <div className="sm:col-span-2">
              <MapNoteBox>
                <strong className="mb-1 block type-label-sm uppercase text-primary">
                  Inquiry
                </strong>
                Use the inquiry form at the bottom of this page. Include a phone
                number with country code so the chamber can respond. A preferred
                description is optional.
              </MapNoteBox>
            </div>
        </div>
      </Section>
    </>
  );
}

function ContactRow({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <div className="flex h-full items-start gap-3 rounded border border-outline-variant/30 bg-surface-container-lowest p-4">
      <MaterialIcon name={icon} className="mt-1 shrink-0 text-secondary" />
      <div className="min-w-0">
        <h3 className="type-headline-sm text-primary">{title}</h3>
        <p className="mt-1 break-words type-body-sm text-on-surface-variant">{text}</p>
      </div>
    </div>
  );
}

function EmailRow({
  title,
  value,
  confirmed,
}: {
  title: string;
  value: string;
  confirmed: boolean;
}) {
  return (
    <div className="flex h-full items-start gap-3 rounded border border-outline-variant/30 bg-surface-container-lowest p-4">
      <MaterialIcon name="mail" className="mt-1 shrink-0 text-secondary" />
      <div className="min-w-0">
        <h3 className="type-headline-sm text-primary">{title}</h3>
        {value.includes("@") ? (
          <a
            href={`mailto:${value}`}
            className="mt-1 block break-words type-body-sm text-on-surface-variant underline-offset-2 hover:underline"
          >
            {value}
          </a>
        ) : (
          <p className="mt-1 break-words type-body-sm text-on-surface-variant">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function ContactLinkRow({
  icon,
  title,
  href,
  label,
  note,
}: {
  icon: string;
  title: string;
  href: string;
  label: string;
  note?: string;
}) {
  return (
    <div className="flex h-full items-start gap-3 rounded border border-outline-variant/30 bg-surface-container-lowest p-4">
      <MaterialIcon name={icon} className="mt-1 shrink-0 text-secondary" />
      <div className="min-w-0">
        <h3 className="type-headline-sm text-primary">{title}</h3>
        <a
          href={href}
          className="mt-1 block break-words type-body-sm text-on-surface-variant underline-offset-2 hover:underline"
        >
          {label}
        </a>
        {note && (
          <p className="mt-1 type-body-sm text-on-surface-variant">{note}</p>
        )}
      </div>
    </div>
  );
}

function MapNote({ address }: { address: string }) {
  return (
    <MapNoteBox>
      <strong className="mb-1 block type-label-sm uppercase text-primary">
        Office / maps
      </strong>
      {`Chamber: ${address} Visitors should confirm availability before attending.`}
    </MapNoteBox>
  );
}

function MapNoteBox({ children }: { children: ReactNode }) {
  return (
    <div className="rounded border border-outline-variant/30 bg-surface-container-low p-4 type-body-sm text-on-surface-variant">
      {children}
    </div>
  );
}

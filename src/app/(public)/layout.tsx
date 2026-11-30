import { Suspense } from "react";
import { WhatsAppFloat } from "@/components/content/WhatsAppFloat";
import { InquirySection } from "@/components/forms/InquirySection";
import { ComplianceBar } from "@/components/layout/ComplianceBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getLive } from "@/lib/live";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const live = await getLive();

  return (
    <>
      <ComplianceBar
        advocateName={live.siteConfig.advocateName}
        practiceName={live.siteConfig.practiceName}
      />
      <Suspense
        fallback={
          <div className="h-[4.5rem] border-b border-outline-variant/30 bg-surface" />
        }
      >
        <SiteHeader
          showAssociates={live.publicationFlags.associatesConfirmed}
          practiceName={live.siteConfig.practiceName}
          descriptor={live.siteConfig.professionalDescriptor}
        />
      </Suspense>
      <main className="flex-1">{children}</main>
      <InquirySection />
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}

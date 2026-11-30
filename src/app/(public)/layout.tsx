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
      <SiteHeader
        showAssociates={live.publicationFlags.associatesConfirmed}
        practiceName={live.siteConfig.practiceName}
        descriptor={live.siteConfig.professionalDescriptor}
      />
      <main className="flex-1">{children}</main>
      <InquirySection />
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}

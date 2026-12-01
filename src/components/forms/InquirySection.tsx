import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Section } from "@/components/ui/Section";

export function InquirySection() {
  return (
    <Section
      id="inquiry"
      eyebrow="Inquiry"
      title="Send an inquiry"
      description="Share your contact details for an administrative response. A preferred description is optional. Submitting this form does not create an advocate-client relationship."
      className="scroll-mt-24 border-t border-outline-variant/30 bg-surface-container-low py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-3xl rounded border border-outline-variant/40 bg-surface-container-lowest p-5 sm:p-8 lg:p-10">
        <EnquiryForm />
      </div>
    </Section>
  );
}

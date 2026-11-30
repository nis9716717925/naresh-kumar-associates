export const instant = false;

import { CsrfField } from "@/components/admin/CsrfField";
import { redirect } from "next/navigation";
import { saveChamberAction } from "@/app/admin/actions";
import {
  AdminHeading,
  AreaField,
  CheckField,
  Panel,
  SavedNote,
  SaveBar,
  TextField,
} from "@/components/admin/AdminShell";
import { readSession } from "@/lib/auth";
import { readContent } from "@/lib/content-store";

export const metadata = { title: "Chamber — Private registry" };

export default async function ChamberPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  if ((await readSession())?.role !== "principal") redirect("/admin");
  const { saved } = await searchParams;
  const { profile, social, publication } = await readContent();
  return (
    <>
      <AdminHeading
        eyebrow="Identity"
        title="Chamber"
        description="These particulars appear on the public site: name, enrolment, addresses, telephone, WhatsApp, and social links."
      />
      <SavedNote saved={saved} />
      <form action={saveChamberAction} className="space-y-6">
        <CsrfField />
        <Panel>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Practice name" name="practiceName" defaultValue={profile.practiceName} />
            <TextField label="Descriptor" name="professionalDescriptor" defaultValue={profile.professionalDescriptor} />
            <TextField label="Advocate" name="advocateName" defaultValue={profile.advocateName} />
            <TextField label="Title" name="principalTitle" defaultValue={profile.principalTitle} />
            <TextField label="Structure" name="practiceStructure" defaultValue={profile.practiceStructure} />
            <TextField label="Enrolment" name="barEnrolment" defaultValue={profile.barEnrolment} />
            <TextField label="Bar Council" name="barCouncil" defaultValue={profile.barCouncil} />
            <TextField label="Years of practice" name="yearsOfPracticeLabel" defaultValue={profile.yearsOfPracticeLabel} />
          </div>
          <div className="mt-4 grid gap-4">
            <AreaField label="Bar associations" name="barAssociations" defaultValue={profile.barAssociations.join("\n")} hint="One association on each line." rows={3} />
            <AreaField label="Qualifications" name="qualifications" defaultValue={profile.qualifications.join("\n")} hint="One qualification on each line." rows={3} />
            <AreaField label="Jurisdiction" name="jurisdiction" defaultValue={profile.jurisdiction} rows={2} />
            <AreaField label="Structure note" name="structureDisclaimer" defaultValue={profile.structureDisclaimer} rows={3} />
          </div>
        </Panel>
        <Panel>
          <div className="grid gap-4 md:grid-cols-2">
            <AreaField label="Chamber address" name="chamberAddress" defaultValue={profile.chamberAddress} rows={3} />
            <AreaField label="Registered office" name="registeredOfficeAddress" defaultValue={profile.registeredOfficeAddress} rows={3} />
            <TextField label="Mobile" name="mobile" defaultValue={profile.mobile} />
            <TextField label="Additional mobile" name="additionalMobile" defaultValue={profile.additionalMobile} />
            <TextField label="Office telephone" name="officePhone" defaultValue={profile.officePhone} />
            <TextField label="Office hours" name="officeHours" defaultValue={profile.officeHours} />
            <TextField label="Email" name="email" defaultValue={profile.email} />
            <TextField label="Info email" name="infoEmail" defaultValue={profile.infoEmail} />
            <TextField label="WhatsApp number" name="whatsappNumber" defaultValue={profile.whatsappNumber} />
          </div>
          <div className="mt-4">
            <CheckField label="Show the WhatsApp button" name="whatsappEnabled" defaultChecked={profile.whatsappEnabled} />
          </div>
        </Panel>
        <Panel>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Instagram" name="instagram" defaultValue={social.instagram} />
            <TextField label="Facebook" name="facebook" defaultValue={social.facebook} />
            <TextField label="Twitter / X" name="twitter" defaultValue={social.twitter} />
            <TextField label="LinkedIn" name="linkedin" defaultValue={social.linkedin} />
          </div>
          <div className="mt-5 space-y-3">
            <CheckField label="Show associates in the public menu" name="associatesConfirmed" defaultChecked={publication.associatesConfirmed} />
            <CheckField label="Treat contact details as confirmed" name="contactsConfirmed" defaultChecked={publication.contactsConfirmed} />
            <CheckField label="Show social profiles" name="socialUrlsConfirmed" defaultChecked={publication.socialUrlsConfirmed} />
          </div>
        </Panel>
        <SaveBar label="Save chamber" />
      </form>
    </>
  );
}

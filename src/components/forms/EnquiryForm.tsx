"use client";

import { FormEvent, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

type FormState = {
  fullName: string;
  designation: string;
  email: string;
  countryCode: string;
  customCountryCode: string;
  phoneNumber: string;
  forum: string;
  preferredDescription: string;
  consent: boolean;
};

const initial: FormState = {
  fullName: "",
  designation: "",
  email: "",
  countryCode: "+91",
  customCountryCode: "+",
  phoneNumber: "",
  forum: "Not specified",
  preferredDescription: "",
  consent: false,
};

const countryCodes = [
  { value: "+91", label: "India (+91)" },
  { value: "+1", label: "USA / Canada (+1)" },
  { value: "+44", label: "United Kingdom (+44)" },
  { value: "+971", label: "UAE (+971)" },
  { value: "+966", label: "Saudi Arabia (+966)" },
  { value: "+974", label: "Qatar (+974)" },
  { value: "+965", label: "Kuwait (+965)" },
  { value: "+968", label: "Oman (+968)" },
  { value: "+973", label: "Bahrain (+973)" },
  { value: "+65", label: "Singapore (+65)" },
  { value: "+60", label: "Malaysia (+60)" },
  { value: "+61", label: "Australia (+61)" },
  { value: "+64", label: "New Zealand (+64)" },
  { value: "+977", label: "Nepal (+977)" },
  { value: "+880", label: "Bangladesh (+880)" },
  { value: "+94", label: "Sri Lanka (+94)" },
  { value: "+92", label: "Pakistan (+92)" },
  { value: "+86", label: "China (+86)" },
  { value: "+81", label: "Japan (+81)" },
  { value: "+49", label: "Germany (+49)" },
  { value: "+33", label: "France (+33)" },
  { value: "+27", label: "South Africa (+27)" },
] as const;

const forums = [
  "Not specified",
  "Supreme Court of India",
  "National Consumer Disputes Redressal Commission (NCDRC)",
  "Debt Recovery Tribunal (DRT)",
  "National Company Law Tribunal (NCLT)",
  "Arbitration Matters",
  "Commercial Disputes",
  "Trademark / Intellectual Property Rights (IPR)",
  "Corporate Contracts / Litigation",
  "Other",
] as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = Partial<
  Record<"fullName" | "email" | "phoneNumber" | "countryCode" | "consent", string>
>;

export function EnquiryForm() {
  const router = useRouter();
  const formId = useId();
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const resolvedCountryCode =
    form.countryCode === "other" ? form.customCountryCode.trim() : form.countryCode;

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!form.fullName.trim()) next.fullName = "Name is required.";
    if (!emailPattern.test(form.email.trim())) next.email = "Enter a valid email.";
    if (!/^\+\d{1,4}$/.test(resolvedCountryCode)) {
      next.countryCode = "Enter a valid country code, such as +91.";
    }
    const digits = form.phoneNumber.replace(/\D/g, "");
    if (digits.length < 6 || digits.length > 15) {
      next.phoneNumber = "Enter a valid phone number.";
    }
    if (!form.consent) next.consent = "Consent is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          designation: form.designation.trim(),
          email: form.email.trim(),
          countryCode: resolvedCountryCode,
          phoneNumber: form.phoneNumber.replace(/\D/g, ""),
          forum: form.forum,
          preferredDescription: form.preferredDescription.trim(),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setSubmitError(
          data.error || "The inquiry could not be sent. Please try again.",
        );
        return;
      }
      router.push("/contact/success");
    } catch {
      setSubmitError("The inquiry could not be sent. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full min-w-0 rounded border border-outline-variant/50 bg-surface p-2.5 text-base text-on-surface focus:border-secondary focus:ring-0 sm:text-sm";

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block type-label-sm text-primary" htmlFor={`${formId}-name`}>
            Full Legal Name *
          </label>
          <input
            id={`${formId}-name`}
            className={inputClass}
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            autoComplete="name"
            required
          />
          {errors.fullName && (
            <p className="mt-1 text-sm text-error" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>
        <div>
          <label
            className="mb-1 block type-label-sm text-primary"
            htmlFor={`${formId}-designation`}
          >
            Designation / Organization
          </label>
          <input
            id={`${formId}-designation`}
            className={inputClass}
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            autoComplete="organization"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block type-label-sm text-primary" htmlFor={`${formId}-email`}>
            Email Address *
          </label>
          <input
            id={`${formId}-email`}
            type="email"
            className={inputClass}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="email"
            required
          />
          {errors.email && (
            <p className="mt-1 text-sm text-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block type-label-sm text-primary" htmlFor={`${formId}-phone`}>
            Phone Number *
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="Country code"
              className="w-full shrink-0 rounded border border-outline-variant/50 bg-surface p-2.5 text-base text-on-surface focus:border-secondary focus:ring-0 sm:w-[9.5rem] sm:text-sm"
              value={form.countryCode}
              onChange={(e) => setForm({ ...form, countryCode: e.target.value })}
            >
              {countryCodes.map((country) => (
                <option key={country.value} value={country.value}>
                  {country.label}
                </option>
              ))}
              <option value="other">Other</option>
            </select>
            {form.countryCode === "other" && (
              <input
                aria-label="Country calling code"
                className="w-full shrink-0 rounded border border-outline-variant/50 bg-surface p-2.5 text-base text-on-surface focus:border-secondary focus:ring-0 sm:w-20 sm:text-sm"
                value={form.customCountryCode}
                onChange={(e) =>
                  setForm({ ...form, customCountryCode: e.target.value })
                }
                inputMode="tel"
              />
            )}
            <input
              id={`${formId}-phone`}
              type="tel"
              className={`${inputClass} sm:flex-1`}
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              autoComplete="tel-national"
              inputMode="tel"
              required
            />
          </div>
          {(errors.countryCode || errors.phoneNumber) && (
            <p className="mt-1 text-sm text-error" role="alert">
              {errors.countryCode || errors.phoneNumber}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block type-label-sm text-primary" htmlFor={`${formId}-forum`}>
          Forum of Jurisdiction
        </label>
        <select
          id={`${formId}-forum`}
          className={inputClass}
          value={form.forum}
          onChange={(e) => setForm({ ...form, forum: e.target.value })}
        >
          {forums.map((forum) => (
            <option key={forum}>{forum}</option>
          ))}
        </select>
      </div>

      <div>
        <label
          className="mb-1 block type-label-sm text-primary"
          htmlFor={`${formId}-description`}
        >
          Preferred Description
        </label>
        <textarea
          id={`${formId}-description`}
          rows={4}
          className={inputClass}
          value={form.preferredDescription}
          onChange={(e) =>
            setForm({ ...form, preferredDescription: e.target.value })
          }
        />
        <p className="mt-1 type-body-sm text-on-surface-variant">
          Optional. You may leave this blank.
        </p>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 rounded border-outline text-primary focus:ring-0"
            checked={form.consent}
            onChange={(e) => setForm({ ...form, consent: e.target.checked })}
            required
          />
          <span className="type-body-sm leading-tight text-on-surface-variant">
            I acknowledge that this transmission is purely administrative and
            informational, and does not constitute solicitation or create an
            advocate-client relationship under the Advocates Act, 1961. I consent
            to processing of this enquiry as described in the Privacy Policy.
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1 text-sm text-error" role="alert">
            {errors.consent}
          </p>
        )}
      </div>

      {submitError && (
        <p className="text-sm text-error" role="alert">
          {submitError}
        </p>
      )}

      <div className="pt-2">
        <Button type="submit" variant="primary" className="w-full sm:w-auto" disabled={submitting}>
          {submitting ? "Sending…" : "Send inquiry"}
        </Button>
      </div>
    </form>
  );
}

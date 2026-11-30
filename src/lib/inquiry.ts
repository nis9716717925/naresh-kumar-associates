/**
 * Inbox that receives inquiry-form submissions.
 *
 * Set `INQUIRY_RECIPIENT_EMAIL` in the environment, or replace the fallback
 * below when the address is confirmed. The environment variable takes priority.
 *
 * Delivery also needs SMTP settings (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS,
 * and optionally SMTP_FROM). See `.env.example`.
 */
export const INQUIRY_RECIPIENT_EMAIL_FALLBACK = "";

export function getInquiryRecipientEmail(): string {
  return (
    process.env.INQUIRY_RECIPIENT_EMAIL || INQUIRY_RECIPIENT_EMAIL_FALLBACK
  ).trim();
}

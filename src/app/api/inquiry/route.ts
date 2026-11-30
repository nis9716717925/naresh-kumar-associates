import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { addInquiry } from "@/lib/content-store";
import { getInquiryRecipientEmail } from "@/lib/inquiry";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type InquiryPayload = {
  fullName?: unknown;
  designation?: unknown;
  email?: unknown;
  countryCode?: unknown;
  phoneNumber?: unknown;
  forum?: unknown;
  preferredDescription?: unknown;
};

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export async function POST(request: Request) {
  let payload: InquiryPayload;
  try {
    payload = (await request.json()) as InquiryPayload;
  } catch {
    return NextResponse.json(
      { error: "The inquiry could not be read. Please try again." },
      { status: 400 },
    );
  }

  const fullName = clean(payload.fullName, 120);
  const designation = clean(payload.designation, 160);
  const email = clean(payload.email, 160);
  const countryCode = clean(payload.countryCode, 8);
  const phoneNumber = clean(payload.phoneNumber, 24).replace(/\D/g, "");
  const forum = clean(payload.forum, 160);
  const preferredDescription = clean(payload.preferredDescription, 4000);

  if (
    !fullName ||
    !emailPattern.test(email) ||
    !/^\+\d{1,4}$/.test(countryCode) ||
    phoneNumber.length < 6 ||
    phoneNumber.length > 15
  ) {
    return NextResponse.json(
      { error: "Check the required fields and try again." },
      { status: 400 },
    );
  }

  const recipient = getInquiryRecipientEmail();
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 465);
  const canEmail = Boolean(
    recipient && emailPattern.test(recipient) && host && user && pass,
  );

  const lines = [
    "New website inquiry",
    "",
    `Name: ${fullName}`,
    designation ? `Designation / organisation: ${designation}` : "",
    `Email: ${email}`,
    `Phone: ${countryCode} ${phoneNumber}`,
    forum && forum !== "Not specified" ? `Forum of jurisdiction: ${forum}` : "",
    "",
    "Preferred description:",
    preferredDescription || "(not provided)",
  ].filter((line) => line !== "");

  let emailed = false;
  if (canEmail && host && user && pass) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || user,
        to: recipient,
        replyTo: email,
        subject: `Website inquiry from ${fullName}`,
        text: lines.join("\n"),
      });
      emailed = true;
    } catch (error) {
      console.error("Inquiry email failed", error);
    }
  }

  try {
    await addInquiry({
      fullName,
      designation,
      email,
      countryCode,
      phoneNumber,
      forum,
      preferredDescription,
      emailed,
    });
  } catch (error) {
    console.error("Inquiry store failed", error);
    return NextResponse.json(
      { error: "The inquiry could not be saved. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, emailed });
}

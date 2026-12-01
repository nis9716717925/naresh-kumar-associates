import { cache } from "react";
import { intendedDomain, intendedSiteUrl, siteConfig as staticSite } from "@/lib/site";
import { readContent, type SiteContent } from "@/lib/content-store";

function digits(value: string) {
  return value.replace(/\D/g, "");
}

export function toTel(value: string) {
  const raw = digits(value);
  if (!raw) return "";
  if (raw.startsWith("91")) return `tel:+${raw}`;
  if (raw.length === 10) return `tel:+91${raw}`;
  return `tel:+91${raw.replace(/^0/, "")}`;
}

export function toWhatsApp(value: string) {
  const raw = digits(value);
  if (!raw) return "";
  const intl = raw.length === 10 ? `91${raw}` : raw;
  return `https://wa.me/${intl}`;
}

export const getLive = cache(async () => {
  const content = await readContent();
  const profile = content.profile;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || intendedSiteUrl;

  const siteConfig = {
    title: `${profile.practiceName} — ${profile.professionalDescriptor}`,
    description:
      "Informational portal for Advocate Naresh Kumar (Individual Practice), presented under the branding Naresh Kumar & Associates. Subject to Bar Council of India Rule 36. Educational content only; no solicitation.",
    url: siteUrl,
    domain: intendedDomain,
    ...profile,
    proprietorLabel: staticSite.proprietorLabel,
    portraitSrc: staticSite.portraitSrc,
    portraitAlt: staticSite.portraitAlt,
    mobileTel: toTel(profile.mobile),
    additionalMobileTel: toTel(profile.additionalMobile),
    officePhoneTel: toTel(profile.officePhone),
    whatsappUrl: toWhatsApp(profile.whatsappNumber),
    officePhoneNote: "",
    emailConfirmed: profile.email.includes("@"),
    infoEmailConfirmed: profile.infoEmail.includes("@"),
    copyrightYear: "2026",
    logoInitials: "NKA",
  };

  const publishedAreas = content.practiceAreas.filter((area) => area.published);
  const publishedArticles = content.articles.filter((article) => article.published);

  return {
    content,
    siteConfig,
    socialLinks: content.social,
    publicationFlags: content.publication,
    practiceAreas: publishedAreas,
    featuredPracticeAreas: publishedAreas.filter((area) => area.featured),
    forumCards: content.forums.filter((forum) => forum.published),
    associates: content.associates.filter((associate) => associate.published),
    articles: publishedArticles,
    lawUpdates: content.lawUpdates.filter((update) => update.published),
    news: content.news.filter((item) => item.published),
    guides: content.guides.filter((guide) => guide.published),
    siteFaq: content.siteFaq,
    legalFaq: content.legalFaq,
  };
});

export type LiveSite = Awaited<ReturnType<typeof getLive>>;
export type { SiteContent };

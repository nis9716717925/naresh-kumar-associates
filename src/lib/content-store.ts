import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag, revalidateTag, updateTag } from "next/cache";
import {
  articles as seedArticles,
  associates as seedAssociates,
  forumCards as seedForums,
  lawUpdates as seedUpdates,
  legalFaq as seedLegalFaq,
  practiceAreas as seedAreas,
  siteConfig,
  siteFaq as seedSiteFaq,
  socialLinks as seedSocial,
  displayValue,
  publicationFlags,
} from "@/lib/site";

export type PracticeRecord = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  statutes: string;
  featured: boolean;
  published: boolean;
};

export type ForumRecord = {
  id: string;
  icon: string;
  title: string;
  description: string;
  label: string;
  published: boolean;
};

export type AssociateRecord = {
  id: string;
  name: string;
  imageSrc: string;
  imageAlt: string;
  published: boolean;
};

export type ArticleRecord = {
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body: string[];
  published: boolean;
};

export type UpdateRecord = {
  slug: string;
  title: string;
  date: string;
  source: string;
  summary: string;
  published: boolean;
};

export type NewsRecord = {
  id: string;
  title: string;
  summary: string;
  published: boolean;
};

export type GuideRecord = {
  id: string;
  title: string;
  href: string;
  published: boolean;
};

export type FaqRecord = {
  id: string;
  question: string;
  answer: string;
};

export type SiteContent = {
  profile: {
    practiceName: string;
    professionalDescriptor: string;
    practiceStructure: string;
    advocateName: string;
    principalTitle: string;
    barEnrolment: string;
    barCouncil: string;
    barAssociations: string[];
    qualifications: string[];
    yearsOfPracticeLabel: string;
    jurisdiction: string;
    chamberAddress: string;
    registeredOfficeAddress: string;
    mobile: string;
    additionalMobile: string;
    officePhone: string;
    officeHours: string;
    email: string;
    infoEmail: string;
    whatsappNumber: string;
    whatsappEnabled: boolean;
    structureDisclaimer: string;
  };
  social: {
    instagram: string;
    facebook: string;
    twitter: string;
    linkedin: string;
  };
  publication: {
    associatesConfirmed: boolean;
    contactsConfirmed: boolean;
    socialUrlsConfirmed: boolean;
  };
  practiceAreas: PracticeRecord[];
  forums: ForumRecord[];
  associates: AssociateRecord[];
  articles: ArticleRecord[];
  lawUpdates: UpdateRecord[];
  news: NewsRecord[];
  guides: GuideRecord[];
  siteFaq: FaqRecord[];
  legalFaq: FaqRecord[];
};

export type InquiryRecord = {
  id: string;
  createdAt: string;
  status: "new" | "reviewed" | "archived";
  fullName: string;
  designation: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  forum: string;
  preferredDescription: string;
  emailed: boolean;
};

const dataDir = path.join(process.cwd(), "data");
const contentPath = path.join(dataDir, "content.json");
const inquiryPath = path.join(dataDir, "inquiries.json");

function seedContent(): SiteContent {
  return {
    profile: {
      practiceName: siteConfig.practiceName,
      professionalDescriptor: siteConfig.professionalDescriptor,
      practiceStructure: siteConfig.practiceStructure,
      advocateName: siteConfig.advocateName,
      principalTitle: siteConfig.principalTitle,
      barEnrolment: siteConfig.barEnrolment,
      barCouncil: siteConfig.barCouncil,
      barAssociations: [...siteConfig.barAssociations],
      qualifications: [...siteConfig.qualifications],
      yearsOfPracticeLabel: siteConfig.yearsOfPracticeLabel,
      jurisdiction: siteConfig.jurisdiction,
      chamberAddress: siteConfig.chamberAddress,
      registeredOfficeAddress: siteConfig.registeredOfficeAddress,
      mobile: siteConfig.mobile,
      additionalMobile: siteConfig.additionalMobile,
      officePhone: siteConfig.officePhone,
      officeHours: siteConfig.officeHours,
      email: displayValue(siteConfig.email) ?? "",
      infoEmail: displayValue(siteConfig.infoEmail) ?? "",
      whatsappNumber: siteConfig.whatsappNumber,
      whatsappEnabled: siteConfig.whatsappEnabled,
      structureDisclaimer: siteConfig.structureDisclaimer,
    },
    social: {
      instagram: seedSocial.instagram,
      facebook: seedSocial.facebook,
      twitter: seedSocial.twitter,
      linkedin: seedSocial.linkedin,
    },
    publication: {
      associatesConfirmed: publicationFlags.associatesConfirmed,
      contactsConfirmed: publicationFlags.contactsConfirmed,
      socialUrlsConfirmed: publicationFlags.socialUrlsConfirmed,
    },
    practiceAreas: seedAreas.map((area) => ({
      slug: area.slug,
      title: area.title,
      category: area.category,
      summary: area.summary,
      statutes: area.statutes,
      featured: area.clientSupplied,
      published: true,
    })),
    forums: seedForums.map((forum) => ({
      id: randomUUID(),
      icon: forum.icon,
      title: forum.title,
      description: forum.description,
      label: forum.label,
      published: true,
    })),
    associates: seedAssociates.map((associate) => ({
      id: associate.id,
      name: associate.name,
      imageSrc: associate.imageSrc,
      imageAlt: associate.imageAlt,
      published: true,
    })),
    articles: seedArticles.map((article) => ({
      ...article,
      body: [...article.body],
      published: true,
    })),
    lawUpdates: seedUpdates.map((update) => ({ ...update })),
    news: [],
    guides: [
      {
        id: "writ-226",
        title: "Understanding writ jurisdiction (Article 226)",
        href: "/resources/legal-faq",
        published: true,
      },
      {
        id: "commercial-procedure",
        title: "Overview of commercial court procedure",
        href: "/practice-areas/corporate-commercial-law",
        published: true,
      },
      {
        id: "arbitration-stages",
        title: "Arbitration filing stages — informational",
        href: "/practice-areas/arbitration-dispute-resolution",
        published: true,
      },
    ],
    siteFaq: seedSiteFaq.map((item) => ({ id: randomUUID(), ...item })),
    legalFaq: seedLegalFaq.map((item) => ({ id: randomUUID(), ...item })),
  };
}

async function ensureDir() {
  await mkdir(dataDir, { recursive: true });
}

async function writeJson(file: string, value: unknown) {
  await ensureDir();
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(value, null, 2), "utf8");
  await rename(temporary, file);
}

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function loadContent(): Promise<SiteContent> {
  try {
    const raw = await readFile(contentPath, "utf8");
    return JSON.parse(raw) as SiteContent;
  } catch {
    const seeded = seedContent();
    await enqueue(() => writeJson(contentPath, seeded));
    return seeded;
  }
}

export async function readContent(): Promise<SiteContent> {
  "use cache";
  cacheTag("site-content");
  cacheLife("max");
  return loadContent();
}

function refreshTag(tag: string) {
  try {
    updateTag(tag);
  } catch {
    revalidateTag(tag, "max");
  }
}

export async function saveContent(content: SiteContent) {
  await enqueue(() => writeJson(contentPath, content));
  refreshTag("site-content");
}

async function loadInquiries(): Promise<InquiryRecord[]> {
  try {
    const raw = await readFile(inquiryPath, "utf8");
    const parsed = JSON.parse(raw) as InquiryRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function readInquiries(): Promise<InquiryRecord[]> {
  return loadInquiries();
}

export async function saveInquiries(records: InquiryRecord[]) {
  await enqueue(() => writeJson(inquiryPath, records));
}

export async function addInquiry(
  record: Omit<InquiryRecord, "id" | "createdAt" | "status">,
) {
  const next: InquiryRecord = {
    ...record,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    status: "new",
  };
  const current = await readInquiries();
  await saveInquiries([next, ...current].slice(0, 1000));
  return next;
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return slug || "item";
}

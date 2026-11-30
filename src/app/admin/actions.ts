"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/audit";
import {
  authenticate,
  changeOwnPassword,
  clearSession,
  createSession,
  csrfMatches,
  ensureAdmin,
  readSession,
  revokeSessions,
  saveClerk,
} from "@/lib/auth";
import {
  readContent,
  readInquiries,
  saveContent,
  saveInquiries,
  slugify,
  type SiteContent,
} from "@/lib/content-store";

async function guard(form: FormData, level: "any" | "principal" = "any") {
  const headerList = await headers();
  const origin = headerList.get("origin");
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  if (!origin || !host) throw new Error("Forbidden");
  if (new URL(origin).host !== host) throw new Error("Forbidden");
  const session = await readSession();
  if (!session) redirect("/admin/login");
  if (!csrfMatches(form, session)) throw new Error("Forbidden");
  if (level === "principal" && session.role !== "principal") redirect("/admin");
  return session;
}

function text(form: FormData, key: string, max: number) {
  const value = form.get(key);
  const raw = typeof value === "string" ? value : "";
  return raw.replace(/[<>\u0000]/g, "").trim().slice(0, max);
}

function httpsUrl(form: FormData, key: string) {
  const value = text(form, key, 200);
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";
    return url.toString().slice(0, 200);
  } catch {
    return "";
  }
}

function lines(form: FormData, key: string, max: number) {
  return text(form, key, max)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function checked(form: FormData, key: string) {
  return form.get(key) === "on";
}

function refresh() {
  revalidatePath("/", "layout");
}

export async function loginAction(form: FormData) {
  const headerList = await headers();
  const origin = headerList.get("origin");
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    redirect("/admin/login?error=forbidden");
  }
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const jar = await cookies();
  const expected = jar.get("nka_login_csrf")?.value ?? "";
  const sent = typeof form.get("csrf") === "string" ? String(form.get("csrf")) : "";
  if (!expected || sent !== expected) redirect("/admin/login?error=forbidden");

  const email = text(form, "email", 160).toLowerCase();
  const password = typeof form.get("password") === "string" ? String(form.get("password")).slice(0, 200) : "";
  if (!(await ensureAdmin())) redirect("/admin/login?error=1");
  const result = await authenticate(email, password, ip);
  if (!result.ok) {
    await recordAudit({
      email: email.includes("@") ? email : "unknown",
      role: "anonymous",
      action: "sign-in failed",
      target: result.reason,
    });
    redirect(`/admin/login?error=${result.reason === "invalid" ? "1" : result.reason}`);
  }
  await createSession(result.account);
  await recordAudit({
    email: result.account.email,
    role: result.account.role,
    action: "sign-in",
    target: "registry",
  });
  redirect("/admin");
}

export async function logoutAction(form: FormData) {
  const session = await guard(form);
  await recordAudit({
    email: session.email,
    role: session.role,
    action: "sign-out",
    target: "this device",
  });
  await clearSession();
  redirect("/admin/login");
}

export async function revokeAllAction(form: FormData) {
  const session = await guard(form);
  await recordAudit({
    email: session.email,
    role: session.role,
    action: "sign-out",
    target: "every device",
  });
  await revokeSessions(session.email);
  redirect("/admin/login");
}

export async function updatePasswordAction(form: FormData) {
  const session = await guard(form);
  const current = String(form.get("current") ?? "").slice(0, 200);
  const next = String(form.get("next") ?? "").slice(0, 200);
  const saved = await changeOwnPassword(session.email, current, next);
  if (!saved) redirect("/admin/account?error=1");
  await recordAudit({
    email: session.email,
    role: session.role,
    action: "password",
    target: "own account",
  });
  redirect("/admin/account?saved=1");
}

export async function saveClerkAction(form: FormData) {
  const session = await guard(form, "principal");
  const email = text(form, "email", 160);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const saved = await saveClerk(email, password, checked(form, "disabled"));
  if (!saved) redirect("/admin/account?error=clerk");
  await recordAudit({
    email: session.email,
    role: session.role,
    action: "clerk",
    target: email.toLowerCase(),
  });
  redirect("/admin/account?saved=clerk");
}

async function mutate(
  form: FormData,
  update: (content: SiteContent) => SiteContent,
  to = "/admin",
  level: "any" | "principal" = "any",
) {
  const session = await guard(form, level);
  const content = await readContent();
  await saveContent(update(content));
  await recordAudit({
    email: session.email,
    role: session.role,
    action: "edit",
    target: to.split("?")[0] || "/admin",
  });
  refresh();
  redirect(to);
}

export async function saveChamberAction(form: FormData) {
  await mutate(form, (content) => ({
    ...content,
    profile: {
      ...content.profile,
      practiceName: text(form, "practiceName", 120),
      professionalDescriptor: text(form, "professionalDescriptor", 80),
      practiceStructure: text(form, "practiceStructure", 80),
      advocateName: text(form, "advocateName", 120),
      principalTitle: text(form, "principalTitle", 80),
      barEnrolment: text(form, "barEnrolment", 40),
      barCouncil: text(form, "barCouncil", 120),
      barAssociations: lines(form, "barAssociations", 500),
      qualifications: lines(form, "qualifications", 500),
      yearsOfPracticeLabel: text(form, "yearsOfPracticeLabel", 160),
      jurisdiction: text(form, "jurisdiction", 300),
      chamberAddress: text(form, "chamberAddress", 400),
      registeredOfficeAddress: text(form, "registeredOfficeAddress", 400),
      mobile: text(form, "mobile", 30),
      additionalMobile: text(form, "additionalMobile", 30),
      officePhone: text(form, "officePhone", 30),
      officeHours: text(form, "officeHours", 160),
      email: text(form, "email", 160),
      infoEmail: text(form, "infoEmail", 160),
      whatsappNumber: text(form, "whatsappNumber", 30),
      whatsappEnabled: checked(form, "whatsappEnabled"),
      structureDisclaimer: text(form, "structureDisclaimer", 600),
    },
    social: {
      instagram: httpsUrl(form, "instagram"),
      facebook: httpsUrl(form, "facebook"),
      twitter: httpsUrl(form, "twitter"),
      linkedin: httpsUrl(form, "linkedin"),
    },
    publication: {
      associatesConfirmed: checked(form, "associatesConfirmed"),
      contactsConfirmed: checked(form, "contactsConfirmed"),
      socialUrlsConfirmed: checked(form, "socialUrlsConfirmed"),
    },
  }), "/admin/chamber?saved=1", "principal");
}

export async function saveAssociateAction(form: FormData) {
  const id = text(form, "id", 80);
  await mutate(form, (content) => {
    const record = {
      id: id || slugify(text(form, "name", 120)),
      name: text(form, "name", 120),
      imageSrc: /^\/images\/associates\/[a-z0-9._-]+$/i.test(text(form, "imageSrc", 200))
        ? text(form, "imageSrc", 200)
        : "/images/associates/portrait.jpg",
      imageAlt: text(form, "imageAlt", 160),
      published: checked(form, "published"),
    };
    const exists = content.associates.some((item) => item.id === record.id);
    return {
      ...content,
      associates: exists
        ? content.associates.map((item) => (item.id === record.id ? record : item))
        : [...content.associates, record],
    };
  }, "/admin/associates?saved=1", "principal");
}

export async function deleteAssociateAction(form: FormData) {
  const id = text(form, "id", 80);
  await mutate(form, 
    (content) => ({
      ...content,
      associates: content.associates.filter((item) => item.id !== id),
    }),
    "/admin/associates",
    "principal",
  );
}

export async function uploadAssociatePhotoAction(form: FormData) {
  await guard(form, "principal");
  const id = text(form, "id", 80);
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0 || file.size > 2_000_000) {
    redirect("/admin/associates?error=photo");
  }
  const allowed = new Map([
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
  ]);
  const extension = allowed.get(file.type);
  if (!extension) redirect("/admin/associates?error=photo");
  const safeId = id.replace(/[^a-z0-9-]/gi, "").slice(0, 40) || randomUUID();
  const filename = `${safeId}-${Date.now()}.${extension}`;
  const directory = path.join(process.cwd(), "public", "images", "associates");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  const imageSrc = `/images/associates/${filename}`;
  await mutate(form, (content) => ({
    ...content,
    associates: content.associates.map((item) =>
      item.id === id ? { ...item, imageSrc } : item,
    ),
  }), "/admin/associates?saved=1", "principal");
}

export async function savePracticeAreaAction(form: FormData) {
  const slug = slugify(text(form, "slug", 80) || text(form, "title", 140));
  await mutate(form, (content) => {
    const record = {
      slug,
      title: text(form, "title", 180),
      category: text(form, "category", 80),
      summary: text(form, "summary", 800),
      statutes: text(form, "statutes", 300),
      featured: checked(form, "featured"),
      published: checked(form, "published"),
    };
    const exists = content.practiceAreas.some((item) => item.slug === slug);
    return {
      ...content,
      practiceAreas: exists
        ? content.practiceAreas.map((item) => (item.slug === slug ? record : item))
        : [...content.practiceAreas, record],
    };
  }, `/admin/practice-areas/${slug}?saved=1`);
}

export async function deletePracticeAreaAction(form: FormData) {
  const slug = text(form, "slug", 80);
  await mutate(form, 
    (content) => ({
      ...content,
      practiceAreas: content.practiceAreas.filter((item) => item.slug !== slug),
    }),
    "/admin/practice-areas",
  );
}

export async function saveForumAction(form: FormData) {
  const id = text(form, "id", 80) || randomUUID();
  await mutate(form, (content) => {
    const record = {
      id,
      icon: text(form, "icon", 40) || "gavel",
      title: text(form, "title", 180),
      description: text(form, "description", 600),
      label: text(form, "label", 80),
      published: checked(form, "published"),
    };
    const exists = content.forums.some((item) => item.id === id);
    return {
      ...content,
      forums: exists
        ? content.forums.map((item) => (item.id === id ? record : item))
        : [...content.forums, record],
    };
  }, "/admin/forums?saved=1");
}

export async function deleteForumAction(form: FormData) {
  const id = text(form, "id", 80);
  await mutate(form, 
    (content) => ({ ...content, forums: content.forums.filter((item) => item.id !== id) }),
    "/admin/forums",
  );
}

export async function saveArticleAction(form: FormData) {
  const slug = slugify(text(form, "slug", 80) || text(form, "title", 180));
  await mutate(form, (content) => {
    const record = {
      slug,
      title: text(form, "title", 200),
      category: text(form, "category", 80),
      date: text(form, "date", 40),
      excerpt: text(form, "excerpt", 400),
      body: lines(form, "body", 8000),
      published: checked(form, "published"),
    };
    const exists = content.articles.some((item) => item.slug === slug);
    return {
      ...content,
      articles: exists
        ? content.articles.map((item) => (item.slug === slug ? record : item))
        : [record, ...content.articles],
    };
  }, `/admin/articles/${slug}?saved=1`);
}

export async function deleteArticleAction(form: FormData) {
  const slug = text(form, "slug", 80);
  await mutate(form, 
    (content) => ({
      ...content,
      articles: content.articles.filter((item) => item.slug !== slug),
    }),
    "/admin/articles",
  );
}

export async function saveUpdateAction(form: FormData) {
  const slug = slugify(text(form, "slug", 80) || text(form, "title", 180));
  await mutate(form, (content) => {
    const record = {
      slug,
      title: text(form, "title", 200),
      date: text(form, "date", 40),
      source: text(form, "source", 200),
      summary: text(form, "summary", 1200),
      published: checked(form, "published"),
    };
    const exists = content.lawUpdates.some((item) => item.slug === slug);
    return {
      ...content,
      lawUpdates: exists
        ? content.lawUpdates.map((item) => (item.slug === slug ? record : item))
        : [record, ...content.lawUpdates],
    };
  }, "/admin/updates?saved=1");
}

export async function deleteUpdateAction(form: FormData) {
  const slug = text(form, "slug", 80);
  await mutate(form, 
    (content) => ({
      ...content,
      lawUpdates: content.lawUpdates.filter((item) => item.slug !== slug),
    }),
    "/admin/updates",
  );
}

export async function saveNewsAction(form: FormData) {
  const id = text(form, "id", 80) || randomUUID();
  await mutate(form, (content) => {
    const record = {
      id,
      title: text(form, "title", 200),
      summary: text(form, "summary", 1200),
      published: checked(form, "published"),
    };
    const exists = content.news.some((item) => item.id === id);
    return {
      ...content,
      news: exists
        ? content.news.map((item) => (item.id === id ? record : item))
        : [record, ...content.news],
    };
  }, "/admin/news?saved=1");
}

export async function deleteNewsAction(form: FormData) {
  const id = text(form, "id", 80);
  await mutate(form, 
    (content) => ({ ...content, news: content.news.filter((item) => item.id !== id) }),
    "/admin/news",
  );
}

export async function saveGuideAction(form: FormData) {
  const id = text(form, "id", 80) || randomUUID();
  await mutate(form, (content) => {
    const record = {
      id,
      title: text(form, "title", 200),
      href: text(form, "href", 200) || "/",
      published: checked(form, "published"),
    };
    const exists = content.guides.some((item) => item.id === id);
    return {
      ...content,
      guides: exists
        ? content.guides.map((item) => (item.id === id ? record : item))
        : [...content.guides, record],
    };
  }, "/admin/guides?saved=1");
}

export async function deleteGuideAction(form: FormData) {
  const id = text(form, "id", 80);
  await mutate(form, 
    (content) => ({ ...content, guides: content.guides.filter((item) => item.id !== id) }),
    "/admin/guides",
  );
}

export async function saveFaqAction(form: FormData) {
  const kind = text(form, "kind", 20) === "legal" ? "legalFaq" : "siteFaq";
  const id = text(form, "id", 80) || randomUUID();
  await mutate(form, (content) => {
    const record = {
      id,
      question: text(form, "question", 300),
      answer: text(form, "answer", 2000),
    };
    const list = content[kind];
    const exists = list.some((item) => item.id === id);
    return {
      ...content,
      [kind]: exists ? list.map((item) => (item.id === id ? record : item)) : [...list, record],
    };
  }, "/admin/faqs?saved=1");
}

export async function deleteFaqAction(form: FormData) {
  const kind = text(form, "kind", 20) === "legal" ? "legalFaq" : "siteFaq";
  const id = text(form, "id", 80);
  await mutate(form, (content) => ({
    ...content,
    [kind]: content[kind].filter((item) => item.id !== id),
  }), "/admin/faqs");
}

export async function setInquiryStatusAction(form: FormData) {
  const session = await guard(form);
  const id = text(form, "id", 80);
  const status = text(form, "status", 20);
  if (status !== "new" && status !== "reviewed" && status !== "archived") return;
  const records = await readInquiries();
  await saveInquiries(
    records.map((item) => (item.id === id ? { ...item, status } : item)),
  );
  await recordAudit({
    email: session.email,
    role: session.role,
    action: "inquiry",
    target: status,
  });
  refresh();
  redirect(`/admin/inquiries/${id}`);
}

export async function deleteInquiryAction(form: FormData) {
  const session = await guard(form, "principal");
  const id = text(form, "id", 80);
  const records = await readInquiries();
  await saveInquiries(records.filter((item) => item.id !== id));
  await recordAudit({
    email: session.email,
    role: session.role,
    action: "inquiry",
    target: "deleted",
  });
  redirect("/admin/inquiries");
}

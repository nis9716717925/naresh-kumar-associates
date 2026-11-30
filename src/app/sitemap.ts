import type { MetadataRoute } from "next";
import { getLive } from "@/lib/live";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteConfig, publicationFlags, practiceAreas, articles } = await getLive();
  const base = siteConfig.url;
  const lastModified = new Date();
  const routes = [
    "/",
    "/about",
    "/profile",
    ...(publicationFlags.associatesConfirmed ? ["/associates"] : []),
    "/qualifications",
    "/experience",
    "/practice-areas",
    ...practiceAreas.map((area) => `/practice-areas/${area.slug}`),
    "/practice-information",
    "/contact",
    "/faq",
    "/disclaimer",
    "/privacy",
    "/terms",
    "/sitemap",
    "/resources/articles",
    ...articles.map((article) => `/resources/articles/${article.slug}`),
    "/resources/updates",
    "/resources/news",
    "/resources/guides",
    "/resources/legal-faq",
  ];

  return routes.map((route) => ({
    url: `${base}${route === "/" ? "" : route}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: route === "/" ? 1 : 0.7,
  }));
}

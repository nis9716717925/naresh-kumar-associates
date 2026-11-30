import type { MetadataRoute } from "next";
import { getLive } from "@/lib/live";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { publicationFlags, siteConfig } = await getLive();
  const disallow = ["/contact/success", "/admin"];
  if (!publicationFlags.associatesConfirmed) {
    disallow.push("/associates");
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow,
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}

import type { MetadataRoute } from "next";
import { getContent } from "@/lib/store";

// /robots.txt: search engines may read every page, and here is the sitemap.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { site } = await getContent();
  const base = (site.siteUrl || "https://moly-app.vercel.app").replace(/\/$/, "");
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${base}/sitemap.xml` };
}

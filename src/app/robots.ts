import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

// /robots.txt: search engines may read every page, and here is the sitemap.
export default function robots(): MetadataRoute.Robots {
  const base = (site.siteUrl || "https://moly-app.vercel.app").replace(/\/$/, "");
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${base}/sitemap.xml` };
}

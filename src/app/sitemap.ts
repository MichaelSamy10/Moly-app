import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
import { getProducts } from "@/lib/products-server";

// The list of pages Google should find (/sitemap.xml): home, about, contact and every
// published product. Built with the site, so a new product appears after the next update.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = (site.siteUrl || "https://moly-app.vercel.app").replace(/\/$/, "");
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.5 },
    ...getProducts().map((p) => ({
      url: `${base}/products/${p.slug}`,
      ...(p.dateAdded ? { lastModified: p.dateAdded } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

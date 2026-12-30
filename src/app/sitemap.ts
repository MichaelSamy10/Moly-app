import type { MetadataRoute } from "next";
import { getContent } from "@/lib/store";

// The list of pages Google should find (/sitemap.xml): home, about, contact and every
// published product. A product saved in the dashboard appears right away.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, site } = await getContent();
  const base = (site.siteUrl || "https://moly-app.vercel.app").replace(/\/$/, "");
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.5 },
    ...products.map((p) => ({
      url: `${base}/products/${p.slug}`,
      ...(p.dateAdded ? { lastModified: p.dateAdded } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

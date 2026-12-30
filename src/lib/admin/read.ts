// Server-only: the dashboard reads the database directly (never cached), so it
// always shows the latest saved values, hidden products included.
import type { Site, TextPageContent } from "@/lib/content";
import { about, site } from "@/lib/content";
import { buildLibrary, type LibraryScent } from "@/lib/scents";
import type { Scent } from "@/lib/content";
import { db } from "./db";

export const readCategories = async () =>
  (await db().category.findMany({ orderBy: [{ position: "asc" }, { label: "asc" }] })).map(({ slug, label, labelAr }) => ({ slug, label, labelAr }));

const setting = async <T,>(key: string, fallback: T) => ((await db().setting.findUnique({ where: { key } }))?.value as T) ?? fallback;

export const readSite = () => setting<Site>("site", site);
export const readAbout = () => setting<TextPageContent>("about", about);

export async function readScents(): Promise<LibraryScent[]> {
  const saved = await setting<LibraryScent[] | null>("scents", null);
  if (saved) return saved;
  const rows = await db().product.findMany({ select: { scents: true } });
  return buildLibrary(rows.map((r) => ({ scents: r.scents as unknown as Scent[] })));
}

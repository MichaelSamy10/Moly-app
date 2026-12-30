// Server-only: the dashboard reads the database directly (never cached), so it
// always shows the latest saved values, hidden products included.
import type { Site, TextPageContent } from "@/lib/content";
import { about, site } from "@/lib/content";
import { db } from "./db";

export const readCategories = async () =>
  (await db().category.findMany({ orderBy: [{ position: "asc" }, { label: "asc" }] })).map(({ slug, label, labelAr }) => ({ slug, label, labelAr }));

const setting = async <T,>(key: string, fallback: T) => ((await db().setting.findUnique({ where: { key } }))?.value as T) ?? fallback;

export const readSite = () => setting<Site>("site", site);
export const readAbout = () => setting<TextPageContent>("about", about);

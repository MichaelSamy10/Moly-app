// Reads every file in content/categories/ (one file per category, edited in Pages CMS).
// Server-only: used by pages at build time. Client components get the data as props.
import fs from "node:fs";
import path from "node:path";
import type { Category } from "./content";

const DIR = path.join(process.cwd(), "content", "categories");

export function getCategories(): Category[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Partial<Category> & { order?: unknown })
    .map((c) => ({
      slug: String(c.slug ?? "").trim().toLowerCase(),
      label: String(c.label ?? "").trim(),
      labelAr: String(c.labelAr ?? "").trim(),
      // Set in Pages CMS ("Display order"). Categories without a number go last, by name.
      order: Number.isFinite(Number(c.order)) && c.order !== "" && c.order !== null ? Number(c.order) : Infinity,
    }))
    .filter((c) => c.slug && c.label)
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
    .map(({ slug, label, labelAr }) => ({ slug, label, labelAr }));
}

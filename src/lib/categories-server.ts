// Reads every file in content/categories/ (one file per category, edited in Pages CMS),
// in the order set on the "Category order" page (content/category-order.json).
// A product folder (content/products/<slug>/) with no matching category file still
// gets a category, named after the folder, so a new folder shows up on the site.
// Server-only: used by pages at build time. Client components get the data as props.
import fs from "node:fs";
import path from "node:path";
import type { Category } from "./content";
import { productFolders } from "./products-server";

const DIR = path.join(process.cwd(), "content", "categories");
const ORDER_FILE = path.join(process.cwd(), "content", "category-order.json");

// Category slugs in the order the editor dragged them into.
function readOrder(): string[] {
  if (!fs.existsSync(ORDER_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(ORDER_FILE, "utf8")) as { categories?: unknown };
  return Array.isArray(data.categories)
    ? data.categories.map((s) => String(s).trim().toLowerCase())
    : [];
}

// "skin-care" -> "Skin care"
function labelFromSlug(slug: string): string {
  const words = slug.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function getCategories(): Category[] {
  const order = readOrder();
  // Categories missing from the order list go last, by name.
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i === -1 ? Infinity : i;
  };
  const files = fs.existsSync(DIR)
    ? fs.readdirSync(DIR).filter((f) => f.endsWith(".json"))
    : [];
  const fromFiles = files
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Partial<Category>)
    .map((c) => ({
      slug: String(c.slug ?? "").trim().toLowerCase(),
      label: String(c.label ?? "").trim(),
      labelAr: String(c.labelAr ?? "").trim(),
    }))
    .filter((c) => c.slug && c.label);
  // Folders with no category file yet: named after the folder (no Arabic name,
  // so the English one shows in Arabic too) until one is added on the Categories page.
  const known = new Set(fromFiles.map((c) => c.slug));
  const fromFolders = productFolders()
    .filter((slug) => !known.has(slug))
    .map((slug) => ({ slug, label: labelFromSlug(slug), labelAr: "" }));
  return [...fromFiles, ...fromFolders]
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.label.localeCompare(b.label));
}

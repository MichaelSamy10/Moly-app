// Reads every file in content/categories/ (one file per category, edited in Pages CMS),
// in the order set on the "Category order" page (content/category-order.json).
// Server-only: used by pages at build time. Client components get the data as props.
import fs from "node:fs";
import path from "node:path";
import type { Category } from "./content";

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

export function getCategories(): Category[] {
  if (!fs.existsSync(DIR)) return [];
  const order = readOrder();
  // Categories missing from the order list go last, by name.
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i === -1 ? Infinity : i;
  };
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Partial<Category>)
    .map((c) => ({
      slug: String(c.slug ?? "").trim().toLowerCase(),
      label: String(c.label ?? "").trim(),
      labelAr: String(c.labelAr ?? "").trim(),
    }))
    .filter((c) => c.slug && c.label)
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.label.localeCompare(b.label));
}

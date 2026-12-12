// Reads the products from content/products/: one file per category (each is its own
// page in Pages CMS), named after the category slug, e.g. perfumes.json.
// Server-only: used by pages at build time. Client components get the data as props.
import fs from "node:fs";
import path from "node:path";
import { getCategories } from "./categories-server";
import { normalize, type Product } from "./content";

const DIR = path.join(process.cwd(), "content", "products");

function readCategoryFile(file: string): Product[] {
  const category = path.basename(file, ".json").toLowerCase();
  const data = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")) as { products?: unknown };
  const list = Array.isArray(data.products) ? (data.products as Partial<Product>[]) : [];
  // Within a category, the last product in the Pages CMS list shows first,
  // so a product added at the bottom of the list appears at the top.
  return list.map((p) => normalize(p, category)).reverse();
}

// Every published product, newest first. Products added on the same day keep the
// category order (Category order page) and their order within the category.
export function getProducts(): Product[] {
  if (!fs.existsSync(DIR)) return [];
  const order = getCategories().map((c) => c.slug);
  const rank = (file: string) => {
    const i = order.indexOf(path.basename(file, ".json").toLowerCase());
    return i === -1 ? Infinity : i;
  };
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .flatMap(readCategoryFile)
    .filter((p) => p.published && p.slug)
    .sort((a, b) => (b.dateAdded || "").localeCompare(a.dateAdded || ""));
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

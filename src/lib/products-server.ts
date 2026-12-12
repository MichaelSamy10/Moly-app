// Reads the products from content/products/. Each product is one file, and each
// category is a folder named after its slug: content/products/perfumes/body-oil.json.
// A new folder (made with "New folder" in Pages CMS) is a new category.
// Server-only: used by pages at build time. Client components get the data as props.
import fs from "node:fs";
import path from "node:path";
import { normalize, type Product } from "./content";

export const PRODUCTS_DIR = path.join(process.cwd(), "content", "products");

// Category folder names, lowercase, e.g. ["candles", "giveaways", "perfumes"].
export function productFolders(): string[] {
  if (!fs.existsSync(PRODUCTS_DIR)) return [];
  return fs
    .readdirSync(PRODUCTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name.toLowerCase())
    .sort();
}

// Every .json file under the folder, including in its subfolders.
function jsonFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    if (d.isDirectory()) return jsonFiles(full);
    return d.name.endsWith(".json") ? [full] : [];
  });
}

function readProduct(file: string): Product {
  // The first folder under content/products is the category. A product saved
  // outside any folder has no category: it shows only under "All".
  const parts = path.relative(PRODUCTS_DIR, file).split(path.sep);
  const category = parts.length > 1 ? parts[0].toLowerCase() : "";
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<Product>;
  return normalize(data, category);
}

// Every published product in the same order as the Products list in Pages CMS:
// newest first by "Date added", and products added on the same day in file-name
// order (the order Pages CMS keeps them in).
export function getProducts(): Product[] {
  if (!fs.existsSync(PRODUCTS_DIR)) return [];
  return jsonFiles(PRODUCTS_DIR)
    .map((file) => ({ file: path.relative(PRODUCTS_DIR, file), product: readProduct(file) }))
    .filter(({ product: p }) => p.published && p.slug)
    .sort(
      (a, b) =>
        (b.product.dateAdded || "").localeCompare(a.product.dateAdded || "") ||
        (a.file < b.file ? -1 : a.file > b.file ? 1 : 0),
    )
    .map(({ product }) => product);
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

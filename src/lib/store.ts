// Server-only: everything the public pages show. It comes from the database, which
// the admin dashboard edits. Cached until the dashboard saves something
// (updateTag("content")). Without DATABASE_URL (local development) the files in
// content/ are read instead. See docs/features/database.md.
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./admin/db";
import { getCategories } from "./categories-server";
import { about, applyDiscount, normalize, site, type Category, type Product, type Site, type TextPageContent } from "./content";
import { getProducts } from "./products-server";

export const CONTENT_TAG = "content";

export type Content = {
  // Published products only, newest first.
  products: Product[];
  categories: Category[];
  site: Site;
  about: TextPageContent;
};

export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("days");

  if (!process.env.DATABASE_URL)
    return { products: getProducts().map((p) => applyDiscount(p, site.discount)), categories: getCategories(), site, about };

  // A database error throws: a failed build keeps the old site live.
  const [rows, categories, settings] = await Promise.all([
    db().product.findMany({ where: { published: true }, orderBy: [{ dateAdded: "desc" }, { position: "asc" }] }),
    db().category.findMany({ orderBy: [{ position: "asc" }, { label: "asc" }] }),
    db().setting.findMany(),
  ]);
  const setting = <T>(key: string, fallback: T) => (settings.find((s) => s.key === key)?.value as T) ?? fallback;
  const current = setting("site", site);
  return {
    products: rows.map((row) => applyDiscount(rowToProduct(row), current.discount)),
    categories: categories.map(({ slug, label, labelAr }) => ({ slug, label, labelAr })),
    site: current,
    about: setting("about", about),
  };
}

export function rowToProduct(row: { category: string; isNew: boolean; position: number } & Record<string, unknown>): Product {
  const { category, isNew, ...rest } = row;
  return normalize({ ...(rest as Partial<Product>), new: isNew }, category);
}

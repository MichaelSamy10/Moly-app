// One-time move of the content files (formerly edited in Pages CMS) into the database.
// After it has run once it does nothing, so it never overwrites dashboard edits.
// See docs/features/database.md.
import fs from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { normalize, type Product, type Scent } from "../src/lib/content";
import { buildLibrary, mapScents, spelledLike } from "../src/lib/scents";
import { getCategories } from "../src/lib/categories-server";
import { PRODUCTS_DIR } from "../src/lib/products-server";

const json = (file: string) => JSON.parse(fs.readFileSync(file, "utf8"));

// Every product file, published or not, in file-name order.
function productFiles(dir: string): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((d) => {
      const full = path.join(dir, d.name);
      if (d.isDirectory()) return productFiles(full);
      return d.name.endsWith(".json") ? [full] : [];
    })
    .sort();
}

// Second one-time step: make the dashboard's scent list from the products, and give
// products the list's spelling (merges "coconut" / "Coconut").
async function makeScentList(db: PrismaClient) {
  if (await db.setting.findUnique({ where: { key: "scents" } })) return;
  const rows = await db.product.findMany({ select: { slug: true, scents: true } });
  const products = rows.map((r) => ({ slug: r.slug, scents: r.scents as unknown as Scent[] }));
  const library = buildLibrary(products);
  const spell = spelledLike(library);
  await db.$transaction([
    ...products
      .filter((p) => p.scents.length)
      .map((p) => db.product.update({ where: { slug: p.slug }, data: { scents: mapScents(p.scents, spell) } })),
    db.setting.create({ data: { key: "scents", value: library } }),
  ]);
  console.log(`database: made the scent list (${library.length} scents)`);
}

async function main() {
  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
  });
  if (await db.setting.findUnique({ where: { key: "imported" } })) {
    console.log("database: content already moved, nothing to copy");
    await makeScentList(db);
    return db.$disconnect();
  }
  const seen = new Set<string>();
  const products = productFiles(PRODUCTS_DIR).flatMap((file, position) => {
    const parts = path.relative(PRODUCTS_DIR, file).split(path.sep);
    const category = parts.length > 1 ? parts[0].toLowerCase() : "";
    const p = normalize(json(file) as Partial<Product>, category);
    if (!p.slug || seen.has(p.slug)) {
      console.warn(`database: skipped ${file} (missing or repeated slug)`);
      return [];
    }
    seen.add(p.slug);
    const { new: isNew, ...rest } = p;
    delete (rest as Partial<Product>).categories; // the table stores one `category`
    return [{ ...rest, category, isNew, position }];
  });
  const categories = getCategories().map((c, position) => ({ ...c, position }));
  const settings = ["site", "about"].map((key) => ({
    key,
    value: json(path.join(process.cwd(), "content", `${key}.json`)),
  }));

  settings.push({ key: "imported", value: new Date().toISOString() });
  try {
    await db.$transaction([
      db.product.deleteMany(),
      db.category.deleteMany(),
      db.setting.deleteMany(),
      db.category.createMany({ data: categories }),
      db.product.createMany({ data: products }),
      db.setting.createMany({ data: settings }),
    ]);
    console.log(`database: moved ${products.length} products, ${categories.length} categories`);
    await makeScentList(db);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

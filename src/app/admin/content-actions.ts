"use server";

// Saving the site's content from the dashboard. Server actions can be called
// directly, so each one checks that an admin is signed in. After a save,
// updateTag makes the public pages show it at once.
import { put } from "@vercel/blob";
import { updateTag } from "next/cache";
import { currentAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";
import { readScents } from "@/lib/admin/read";
import { normalize, type Product, type Scent, type Site, type TextPageContent } from "@/lib/content";
import { mapScents, scentKey, type LibraryScent } from "@/lib/scents";
import { CONTENT_TAG } from "@/lib/store";

type Result = { error?: string };
const SIGN_IN = "You are signed out. Open /admin and sign in again.";

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
// Links typed by an admin: web, email or phone links only (never "javascript:").
const badLink = (v: string) => !!v && !/^(https?:\/\/|mailto:|tel:)/i.test(v);
const badImage = (v: string) => !!v && !/^(\/|https:\/\/|data:image\/)/i.test(v);
const toSlug = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export async function saveProduct(input: Product & { category: string }, original: string): Promise<Result> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  const category = text(input.category);
  const p = normalize(input, category);
  if (!p.name) return { error: "Type the product's English name." };
  if (p.dateAdded && !/^\d{4}-\d{2}-\d{2}$/.test(p.dateAdded)) return { error: "The date is not valid." };
  if (category && !(await db().category.findUnique({ where: { slug: category } }))) return { error: "That category no longer exists." };
  if (badLink(p.orderUrl)) return { error: "The order link must start with https://" };
  if ([p.image, ...p.images].some(badImage)) return { error: "A photo address is not valid." };

  // The page address (slug) is set once, so links already shared keep working.
  const data = {
    category, name: p.name, nameAr: p.nameAr, price: p.price, priceBefore: p.priceBefore, sizes: p.sizes, scents: p.scents,
    images: p.images, image: p.image, description: p.description, descriptionAr: p.descriptionAr, notes: p.notes,
    notesAr: p.notesAr, orderUrl: p.orderUrl, published: p.published, isNew: p.new, dateAdded: p.dateAdded,
  };
  if (original) {
    const done = await db().product.updateMany({ where: { slug: original }, data });
    if (done.count !== 1) return { error: "This product was deleted." };
  } else {
    const base = toSlug(p.slug || p.name) || "product";
    let slug = base;
    for (let n = 2; await db().product.findUnique({ where: { slug } }); n++) slug = `${base}-${n}`;
    // New products go first among those added on the same day.
    const first = await db().product.aggregate({ _min: { position: true } });
    await db().product.create({ data: { ...data, slug, position: (first._min.position ?? 0) - 1 } });
  }
  updateTag(CONTENT_TAG);
  return {};
}

export async function deleteProduct(slug: string): Promise<Result> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  await db().product.deleteMany({ where: { slug } });
  updateTag(CONTENT_TAG);
  return {};
}

// The whole category list, in button order. Categories left out are deleted.
export async function saveCategories(list: { slug: string; label: string; labelAr: string }[]): Promise<Result> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  const rows = list.map((c, position) => ({
    slug: toSlug(text(c.slug) || text(c.label)),
    label: text(c.label),
    labelAr: text(c.labelAr),
    position,
  }));
  if (rows.some((c) => !c.label || !c.slug)) return { error: "Every category needs an English name." };
  if (new Set(rows.map((c) => c.slug)).size !== rows.length) return { error: "Two categories have the same name." };
  const used = await db().product.findMany({
    where: { category: { notIn: ["", ...rows.map((c) => c.slug)] } },
    select: { category: true },
    distinct: ["category"],
  });
  if (used.length) return { error: `Move or delete the products in "${used.map((u) => u.category).join(", ")}" before deleting that category.` };
  await db().$transaction([db().category.deleteMany(), db().category.createMany({ data: rows })]);
  updateTag(CONTENT_TAG);
  return {};
}

async function saveSetting(key: "site" | "about", value: Site | TextPageContent) {
  await db().setting.upsert({ where: { key }, create: { key, value }, update: { value } });
  updateTag(CONTENT_TAG);
}

export async function saveSite(input: Site): Promise<Result> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  const site: Site = {
    siteName: text(input.siteName),
    logo: text(input.logo),
    siteUrl: text(input.siteUrl),
    currency: text(input.currency),
    whatsappNumber: text(input.whatsappNumber).replace(/\D/g, ""),
    googleAnalyticsId: text(input.googleAnalyticsId),
    googleVerification: text(input.googleVerification),
    catalogTitleImage: text(input.catalogTitleImage),
    discount: text(input.discount),
  };
  if (site.discount && !/^\d{1,2}$/.test(site.discount)) return { error: "The discount must be a whole number from 0 to 99." };
  if (!site.siteName) return { error: "Type the site name." };
  if (site.siteUrl && !/^https:\/\/[^\s/]+/i.test(site.siteUrl)) return { error: "The website address must start with https://" };
  if ([site.logo, site.catalogTitleImage].some(badImage)) return { error: "A photo address is not valid." };
  await saveSetting("site", site);
  return {};
}

export async function saveAbout(input: TextPageContent): Promise<Result> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  await saveSetting("about", { body: text(input.body), bodyAr: text(input.bodyAr) });
  return {};
}

// The whole scent list. `was` is an entry's key before editing ("" for a new one):
// products follow a rename, and lose a scent that is no longer in the list.
export async function saveScents(list: (LibraryScent & { was: string })[]): Promise<Result> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  const rows = list.map((s) => ({
    was: text(s.was),
    en: text(s.en),
    ar: text(s.ar),
    gender: s.gender === "women" || s.gender === "men" ? s.gender : ("" as const),
  }));
  if (rows.some((s) => !s.en)) return { error: "Every scent needs an English name." };
  if (new Set(rows.map(scentKey)).size !== rows.length) return { error: "The same scent is in the list twice." };

  const renamed = new Map(rows.filter((r) => r.was).map((r) => [r.was, r]));
  const removed = new Set((await readScents()).map(scentKey).filter((k) => !renamed.has(k)));
  const products = await db().product.findMany({ select: { slug: true, scents: true } });
  const updates = products.flatMap(({ slug, scents }) => {
    const before = scents as unknown as Scent[];
    const after = mapScents(before, (s) => {
      const to = renamed.get(scentKey(s));
      if (to) return { en: to.en, ar: to.ar, gender: to.gender, soldOut: s.soldOut };
      return removed.has(scentKey(s)) ? null : s;
    });
    return JSON.stringify(after) === JSON.stringify(before) ? [] : [db().product.update({ where: { slug }, data: { scents: after } })];
  });
  const value = rows.map(({ en, ar, gender }) => ({ en, ar, gender }));
  await db().$transaction([...updates, db().setting.upsert({ where: { key: "scents" }, create: { key: "scents", value }, update: { value } })]);
  updateTag(CONTENT_TAG);
  return {};
}

// Puts one scent on exactly these products (and takes it off the others).
export async function setScentProducts(key: string, slugs: string[]): Promise<Result> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  const scent = (await readScents()).find((s) => scentKey(s) === key);
  if (!scent) return { error: "That scent is no longer in the list." };
  const chosen = new Set(slugs);
  const products = await db().product.findMany({ select: { slug: true, scents: true } });
  const updates = products.flatMap(({ slug, scents }) => {
    const list = scents as unknown as Scent[];
    const has = list.some((s) => scentKey(s) === key);
    if (has === chosen.has(slug)) return [];
    const next = has ? list.filter((s) => scentKey(s) !== key) : [...list, { ...scent, soldOut: false }];
    return [db().product.update({ where: { slug }, data: { scents: next } })];
  });
  await db().$transaction(updates);
  updateTag(CONTENT_TAG);
  return {};
}

export async function uploadPhoto(form: FormData): Promise<{ url?: string; error?: string }> {
  if (!(await currentAdmin())) return { error: SIGN_IN };
  const file = form.get("file");
  if (!(file instanceof File) || !/^image\/(jpeg|png|webp)$/.test(file.type)) return { error: "Choose a photo (JPG, PNG or WebP)." };
  if (file.size > 4 * 1024 * 1024) return { error: "That photo is too large." };
  // Local testing without photo storage: keep the picture inline.
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN && !process.env.VERCEL)
    return { url: `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}` };
  try {
    const blob = await put(`photos/photo.${file.type.split("/")[1]}`, file, { access: "public", addRandomSuffix: true });
    return { url: blob.url };
  } catch (e) {
    console.error("photo upload failed", e);
    return { error: "The photo storage did not accept the photo. Try again." };
  }
}

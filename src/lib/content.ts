// All editable content lives in /content/*.json (edited through the CMS).
import productsFile from "../../content/products.json";
import siteFile from "../../content/site.json";
import categoriesFile from "../../content/categories.json";
import { pick, type Lang } from "./i18n";

export type Size = { en: string; ar: string };

export type Category = { slug: string; label: string; labelAr: string; published: boolean };

export type Product = {
  slug: string;
  name: string;
  nameAr: string;
  categories: string[];
  price: number;
  sizes: Size[];
  description: string;
  descriptionAr: string;
  notes: string;
  notesAr: string;
  images: string[];
  orderUrl: string;
  published: boolean;
};

export type Social = { platform: string; handle: string; handleAr: string; url: string };

export type Site = {
  siteName: string;
  logo: string;
  siteUrl: string;
  currency: string;
  whatsappNumber: string;
  catalogTitle: string;
  catalogTitleAr: string;
  aboutTitle: string;
  aboutTitleAr: string;
  about: string;
  aboutAr: string;
  contactTitle: string;
  contactTitleAr: string;
  contactIntro: string;
  contactIntroAr: string;
  socials: Social[];
};

export const site = siteFile as Site;

// Accepts the new `categories` list, and the older single `category` value ("Candle"/"Perfume").
function normalizeCategories(p: Partial<Product> & { category?: string }): string[] {
  const legacy = p.category === "Perfume" ? "perfumes" : p.category === "Candle" ? "candles" : "";
  const list = Array.isArray(p.categories) ? p.categories : [];
  const slugs = list.map((c) => String(c).trim().toLowerCase()).filter(Boolean);
  if (legacy && !slugs.includes(legacy)) slugs.unshift(legacy);
  return [...new Set(slugs)];
}

export function getCategories(): Category[] {
  return (categoriesFile.categories as Partial<Category>[])
    .map((c) => ({
      slug: String(c.slug ?? "").trim().toLowerCase(),
      label: String(c.label ?? "").trim(),
      labelAr: String(c.labelAr ?? "").trim(),
      published: c.published !== false,
    }))
    .filter((c) => c.published && c.slug && c.label);
}

// Name of the first category a product belongs to, in the current language.
export function categoryLabel(product: Product, categories: Category[], lang: Lang): string {
  const slug = product.categories[0];
  const c = categories.find((x) => x.slug === slug);
  if (!c) return slug ?? "";
  return pick(lang, c.label, c.labelAr);
}

// The CMS drops empty fields when it saves, so fill in defaults and trim text here.
function normalize(p: Partial<Product> & { category?: string }): Product {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    slug: s(p.slug),
    name: s(p.name),
    nameAr: s(p.nameAr),
    categories: normalizeCategories(p),
    price: Number(p.price) || 0,
    sizes: Array.isArray(p.sizes) ? p.sizes.map((z) => ({ en: s(z.en), ar: s(z.ar) })) : [],
    description: s(p.description),
    descriptionAr: s(p.descriptionAr),
    notes: s(p.notes),
    notesAr: s(p.notesAr),
    images: Array.isArray(p.images) ? p.images.filter((i): i is string => typeof i === "string" && i.length > 0) : [],
    orderUrl: s(p.orderUrl),
    published: p.published !== false,
  };
}

export function getProducts(): Product[] {
  return (productsFile.products as (Partial<Product> & { category?: string })[]).map(normalize).filter((p) => p.published && p.slug);
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

// All editable content lives in /content/*.json (edited through the CMS).
import productsFile from "../../content/products.json";
import siteFile from "../../content/site.json";
import aboutFile from "../../content/about.json";
import contactFile from "../../content/contact.json";
import { pick, type Lang } from "./i18n";

// A size's photos, shown as a carousel on the product page.
// soldOut: ticked in the CMS, picking this size shows "Sold out" and disables ordering.
// price: this size's price; empty means use the product price.
export type Size = { en: string; ar: string; price: string; soldOut: boolean };

// An optional scent the customer can pick on the product page.
// soldOut: ticked in the CMS, picking this scent shows "Sold out" and disables ordering.
export type Scent = { en: string; ar: string; soldOut: boolean };

export type Category = {
  slug: string;
  label: string;
  labelAr: string;
};

export type Product = {
  slug: string;
  name: string;
  nameAr: string;
  categories: string[];
  // Optional. Text so it can hold a range like "120-150"; empty when not set.
  price: string;
  sizes: Size[];
  // Product page carousel; the same whichever size or scent is picked.
  images: string[];
  // Optional: when empty, no scent buttons are shown.
  scents: Scent[];
  description: string;
  descriptionAr: string;
  notes: string;
  notesAr: string;
  image: string;
  orderUrl: string;
  published: boolean;
  // Ticked in the CMS: shows a "New" badge on the product card.
  new: boolean;
  // yyyy-MM-dd, set in the CMS. Used by the "Newest first" sort.
  dateAdded: string;
};

// Footer icon: links to the profile.
export type Social = {
  platform: string;
  platformAr: string;
  handle: string;
  handleAr: string;
  url: string;
};

// Contact page button: opens a chat with us in that app.
export type ContactLink = {
  platform: string;
  platformAr: string;
  handle: string;
  handleAr: string;
  messageUrl: string;
};

export type Site = {
  siteName: string;
  logo: string;
  siteUrl: string;
  currency: string;
  whatsappNumber: string;
  // Image shown as the home page heading (required in the CMS).
  catalogTitleImage: string;
  socials: Social[];
};

export type TextPageContent = {
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
};

export type ContactContent = {
  socials: ContactLink[];
};

export const site = siteFile as Site;
export const about = aboutFile as TextPageContent;
export const contact = contactFile as ContactContent;

// Accepts the new `categories` list, and the older single `category` value ("Candle"/"Perfume").
function normalizeCategories(
  p: Partial<Product> & { category?: string },
): string[] {
  const legacy =
    p.category === "Perfume"
      ? "perfumes"
      : p.category === "Candle"
        ? "candles"
        : "";
  const list = Array.isArray(p.categories) ? p.categories : [];
  const slugs = list.map((c) => String(c).trim().toLowerCase()).filter(Boolean);
  if (legacy && !slugs.includes(legacy)) slugs.unshift(legacy);
  return [...new Set(slugs)];
}

// Name of the first category a product belongs to, in the current language.
export function categoryLabel(
  product: Product,
  categories: Category[],
  lang: Lang,
): string {
  const slug = product.categories[0];
  const c = categories.find((x) => x.slug === slug);
  if (!c) return slug ?? "";
  return pick(lang, c.label, c.labelAr);
}

// Prices were saved as numbers before they became text fields.
function priceText(v: unknown): string {
  return typeof v === "number" ? String(v) : typeof v === "string" ? v.trim() : "";
}

// The CMS drops empty fields when it saves, so fill in defaults and trim text here.
function normalize(p: Partial<Product> & { category?: string }): Product {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const sizes: Size[] = Array.isArray(p.sizes)
    ? p.sizes.map((z: Partial<Size>) => ({
        en: s(z.en),
        ar: s(z.ar),
        price: priceText(z.price),
        soldOut: z.soldOut === true,
      }))
    : [];
  return {
    slug: s(p.slug),
    name: s(p.name),
    nameAr: s(p.nameAr),
    categories: normalizeCategories(p),
    price: priceText(p.price),
    sizes,
    images: Array.isArray(p.images) ? p.images.map(s).filter(Boolean) : [],
    scents: Array.isArray(p.scents)
      ? p.scents
          .map((z: Partial<Scent>) => ({
            en: s(z.en),
            ar: s(z.ar),
            soldOut: z.soldOut === true,
          }))
          .filter((z) => z.en || z.ar)
      : [],
    description: s(p.description),
    descriptionAr: s(p.descriptionAr),
    notes: s(p.notes),
    notesAr: s(p.notesAr),
    image: s(p.image),
    orderUrl: s(p.orderUrl),
    published: p.published !== false,
    new: p.new === true,
    dateAdded: s(p.dateAdded),
  };
}

// Newest first: the last product in the Pages CMS list shows first on the site,
// so a product added at the bottom of the list appears at the top.
export function getProducts(): Product[] {
  return (productsFile.products as unknown as (Partial<Product> & { category?: string })[])
    .map(normalize)
    .filter((p) => p.published && p.slug)
    .reverse();
}

// Price shown on the product card. The product price when set; otherwise the
// lowest to highest size price ("120-150"); empty when neither is set.
export function cardPrice(p: Product): string {
  if (p.price) return p.price;
  const nums = p.sizes
    .flatMap((z) => z.price.split(/[-–]/))
    .map((x) => Number(x.trim().replace(/,/g, "")))
    .filter((n) => isPrice(n));
  if (nums.length === 0) return "";
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  return lo === hi ? String(lo) : `${lo}-${hi}`;
}

function isPrice(n: number) {
  return Number.isFinite(n) && n > 0;
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

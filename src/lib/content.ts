// The shapes of the site's content (stored in the database, edited in the admin
// dashboard) and the rules for prices and sales.
import { pick, type Lang } from "./i18n";

// A size's photos, shown as a carousel on the product page.
// soldOut: ticked in the dashboard, picking this size shows "Sold out" and disables ordering.
// price: this size's price; empty means use the product price.
// priceBefore: optional price before sale for this size (see salePrice below).
export type Size = { en: string; ar: string; price: string; priceBefore: string; soldOut: boolean };

// An optional scent the customer can pick on the product page.
// soldOut: ticked in the dashboard, picking this scent shows "Sold out" and disables ordering.
// gender: "women" or "men" groups the scent under "For women" or "For men" on the product page;
// empty (not chosen in the dashboard) shows it in a plain "Scent" group after them.
export type ScentGender = "women" | "men" | "";
export type Scent = { en: string; ar: string; soldOut: boolean; gender: ScentGender };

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
  // Optional price before sale. When set (and higher than the price), a "Sale" badge
  // shows and this price is shown crossed out. See docs/features/prices.md.
  priceBefore: string;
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
  // Ticked in the dashboard: shows a "New" badge on the product card.
  new: boolean;
  // yyyy-MM-dd, set in the dashboard. Used by the "Newest first" sort.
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
  // Google Analytics Measurement ID (G-...). Empty: no analytics on the site.
  googleAnalyticsId?: string;
  // Google Search Console "HTML tag" verification code (the content="..." part). Optional.
  googleVerification?: string;
  // Image shown as the home page heading (required in the dashboard).
  catalogTitleImage: string;
  // Percent off every product without its own sale (1-99). Empty: no discount.
  discount?: string;
};

// The About page text (its title is in static-content.ts).
export type TextPageContent = {
  body: string;
  bodyAr: string;
};

// Used only when the database has nothing saved yet (e.g. local development).
export const site: Site = {
  siteName: "Moly by Tina",
  logo: "",
  siteUrl: "https://moly-app.vercel.app",
  currency: "EGP",
  whatsappNumber: "",
  catalogTitleImage: "",
};
export const about: TextPageContent = { body: "", bodyAr: "" };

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

// Prices are stored as text; accept a number too.
function priceText(v: unknown): string {
  return typeof v === "number" ? String(v) : typeof v === "string" ? v.trim() : "";
}

// Fill in defaults for missing fields and trim text.
// category: the product's category slug ("" for none).
export function normalize(p: Partial<Product>, category: string): Product {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const sizes: Size[] = Array.isArray(p.sizes)
    ? p.sizes.map((z: Partial<Size>) => ({
        en: s(z.en),
        ar: s(z.ar),
        price: priceText(z.price),
        priceBefore: priceText(z.priceBefore),
        soldOut: z.soldOut === true,
      }))
    : [];
  return {
    slug: s(p.slug),
    name: s(p.name),
    nameAr: s(p.nameAr),
    categories: category ? [category] : [],
    price: priceText(p.price),
    priceBefore: priceText(p.priceBefore),
    sizes,
    images: Array.isArray(p.images) ? p.images.map(s).filter(Boolean) : [],
    scents: Array.isArray(p.scents)
      ? p.scents
          .map((z: Partial<Scent>) => ({
            en: s(z.en),
            ar: s(z.ar),
            soldOut: z.soldOut === true,
            gender: (z.gender === "women" || z.gender === "men" ? z.gender : "") as ScentGender,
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

// The lowest number in a price ("120-150" → 120), or NaN.
function low(price: string) {
  const nums = price.split(/[-–]/).map((x) => Number(x.trim().replace(/,/g, "")));
  return nums.some((n) => !isPrice(n)) ? NaN : Math.min(...nums);
}

// The price before sale to show crossed out, or "" when there is no sale: both prices
// must be numbers (or ranges) and the price before sale higher than the price.
export function salePrice(price: string, before: string): string {
  return before && price && low(before) > low(price) ? before : "";
}

// Price before sale for the picked size on the product page (i: the size, -1 for none).
// A size with its own price uses its own price before sale, or the product's when the
// size costs the same as the product price. A size without a price uses the product
// price, with the size's price before sale or else the product's.
export function sizePriceBefore(p: Product, i: number): string {
  const z = p.sizes[i];
  if (z?.price) return salePrice(z.price, z.priceBefore || (z.price === p.price ? p.priceBefore : ""));
  return salePrice(p.price, z?.priceBefore || p.priceBefore);
}

// Price before sale on the product card, matching cardPrice(): the product's price before
// sale (or that of a size costing the same as the product price), or for size prices the lowest to highest of each size's price before sale (or its
// price when it has none).
export function cardPriceBefore(p: Product): string {
  if (p.price)
    return salePrice(
      p.price,
      p.priceBefore || p.sizes.find((z) => z.price === p.price && z.priceBefore)?.priceBefore || "",
    );
  if (!p.sizes.some((z) => z.priceBefore)) return "";
  const nums = p.sizes
    .filter((z) => z.price)
    .flatMap((z) => (salePrice(z.price, z.priceBefore) || z.price).split(/[-–]/))
    .map((x) => Number(x.trim().replace(/,/g, "")))
    .filter((n) => isPrice(n));
  if (nums.length === 0) return "";
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  return salePrice(cardPrice(p), lo === hi ? String(lo) : `${lo}-${hi}`);
}

// True when the product, or any of its sizes, has a price before sale: shows the "Sale" badge.
export function onSale(p: Product): boolean {
  return !!cardPriceBefore(p) || p.sizes.some((_, i) => !!sizePriceBefore(p, i));
}

// "150" with 20% off → "120"; a range gets both ends cut. Whole numbers. A price that
// is not a number, or too small to cut, is returned unchanged.
function cutPrice(price: string, percent: number): string {
  if (Number.isNaN(low(price))) return price;
  const nums = price.split(/[-–]/).map((x) => Number(x.trim().replace(/,/g, "")));
  const cut = nums.map((n) => Math.round((n * (100 - percent)) / 100));
  return cut.every(isPrice) && low(price) > Math.min(...cut) ? cut.join("-") : price;
}

// The site-wide discount from site settings. A product with its own sale stays as it
// is. Only what visitors see changes: stored prices are never touched.
export function applyDiscount(p: Product, discount: string | undefined): Product {
  const percent = Number(discount);
  if (!Number.isInteger(percent) || percent < 1 || percent > 99 || onSale(p)) return p;
  const cut = <T extends { price: string; priceBefore: string }>(item: T): T => {
    const price = cutPrice(item.price, percent);
    return price === item.price ? item : { ...item, price, priceBefore: item.price };
  };
  return { ...cut(p), sizes: p.sizes.map(cut) };
}

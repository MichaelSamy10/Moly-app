// All editable content lives in /content/*.json (edited through the CMS).
import productsFile from "../../content/products.json";
import siteFile from "../../content/site.json";

export type Size = { en: string; ar: string };

export type Product = {
  slug: string;
  name: string;
  nameAr: string;
  category: "Candle" | "Perfume";
  price: number;
  sizes: Size[];
  description: string;
  descriptionAr: string;
  notes: string;
  notesAr: string;
  images: string[];
  orderUrl: string;
  giveaway: boolean;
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

// The CMS drops empty fields when it saves, so fill in defaults and trim text here.
function normalize(p: Partial<Product>): Product {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    slug: s(p.slug),
    name: s(p.name),
    nameAr: s(p.nameAr),
    category: p.category === "Perfume" ? "Perfume" : "Candle",
    price: Number(p.price) || 0,
    sizes: Array.isArray(p.sizes) ? p.sizes.map((z) => ({ en: s(z.en), ar: s(z.ar) })) : [],
    description: s(p.description),
    descriptionAr: s(p.descriptionAr),
    notes: s(p.notes),
    notesAr: s(p.notesAr),
    images: Array.isArray(p.images) ? p.images.filter((i): i is string => typeof i === "string" && i.length > 0) : [],
    orderUrl: s(p.orderUrl),
    giveaway: p.giveaway === true,
    published: p.published !== false,
  };
}

export function getProducts(): Product[] {
  return (productsFile.products as Partial<Product>[]).map(normalize).filter((p) => p.published && p.slug);
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

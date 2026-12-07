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

export function getProducts(): Product[] {
  return (productsFile.products as Product[]).filter((p) => p.published !== false);
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

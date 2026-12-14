import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { site } from "@/lib/content";
import { getProduct, getProducts } from "@/lib/products-server";
import { getCategories } from "@/lib/categories-server";

export function generateStaticParams() {
  const all = getProducts();
  // Cache Components needs at least one param; the placeholder 404s via notFound().
  return all.length ? all.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return { title: "Not found" };
  return {
    // Just the product name (no " · Moly by Tina"), so Google Analytics lists products by name.
    // Link previews (WhatsApp, Instagram) still show the shop name.
    title: { absolute: p.name },
    description: p.description,
    openGraph: {
      title: `${p.name} · ${site.siteName}`,
      ...(p.image ? { images: [p.image] } : {}),
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  return (
    <ProductDetail
      product={product}
      categories={getCategories()}
      currency={site.currency}
      siteUrl={site.siteUrl}
      whatsappNumber={site.whatsappNumber}
    />
  );
}

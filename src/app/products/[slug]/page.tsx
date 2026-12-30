import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/components/ProductDetail";
import { getContent } from "@/lib/store";

export async function generateStaticParams() {
  const all = (await getContent()).products;
  // Cache Components needs at least one param; the placeholder 404s via notFound().
  return all.length ? all.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { products, site } = await getContent();
  const p = products.find((x) => x.slug === slug);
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

// The Suspense lets a product added after the site was built get its page on first visit.
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Product params={params} />
    </Suspense>
  );
}

async function Product({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const { products, categories, site } = await getContent();
  const product = products.find((x) => x.slug === slug);
  if (!product) notFound();
  return (
    <ProductDetail
      product={product}
      categories={categories}
      currency={site.currency}
      siteUrl={site.siteUrl}
      whatsappNumber={site.whatsappNumber}
    />
  );
}

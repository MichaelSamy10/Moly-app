import { Catalog } from "@/components/Catalog";
import { getContent } from "@/lib/store";

export default async function Home() {
  const { products, categories, site } = await getContent();
  return (
    <Catalog
      products={products}
      categories={categories}
      siteName={site.siteName}
      titleImage={site.catalogTitleImage?.trim()}
      currency={site.currency}
    />
  );
}

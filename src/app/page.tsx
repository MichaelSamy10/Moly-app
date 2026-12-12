import { Catalog } from "@/components/Catalog";
import { site } from "@/lib/content";
import { getProducts } from "@/lib/products-server";
import { getCategories } from "@/lib/categories-server";

export default function Home() {
  return (
    <Catalog
      products={getProducts()}
      categories={getCategories()}
      siteName={site.siteName}
      titleImage={site.catalogTitleImage?.trim()}
      currency={site.currency}
    />
  );
}

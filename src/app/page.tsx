import { Catalog } from "@/components/Catalog";
import { getCategories, getProducts, site } from "@/lib/content";

export default function Home() {
  return (
    <Catalog
      products={getProducts()}
      categories={getCategories()}
      title={site.catalogTitle}
      titleAr={site.catalogTitleAr}
      currency={site.currency}
    />
  );
}

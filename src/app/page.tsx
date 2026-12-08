import { Catalog } from "@/components/Catalog";
import { getProducts, site } from "@/lib/content";
import { getCategories } from "@/lib/categories-server";

export default function Home() {
  return (
    <Catalog
      products={getProducts()}
      categories={getCategories()}
      siteName={site.siteName}
      titleImage={site.catalogTitleImage?.trim() ?? ""}
      currency={site.currency}
    />
  );
}

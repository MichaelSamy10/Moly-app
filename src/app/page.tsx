import { Catalog } from "@/components/Catalog";
import { getProducts, site } from "@/lib/content";

export default function Home() {
  return <Catalog products={getProducts()} title={site.catalogTitle} titleAr={site.catalogTitleAr} currency={site.currency} />;
}

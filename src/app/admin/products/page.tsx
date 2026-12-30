import { AdminScreen } from "@/components/admin/Guard";
import { ProductList } from "@/components/admin/ProductList";
import { db } from "@/lib/admin/db";
import { readCategories } from "@/lib/admin/read";

export default function ProductsPage() {
  return (
    <AdminScreen title="Products">
      {async () => {
        const products = await db().product.findMany({
          orderBy: [{ dateAdded: "desc" }, { position: "asc" }],
          select: { slug: true, name: true, category: true, price: true, image: true, published: true, dateAdded: true },
        });
        return <ProductList products={products} categories={await readCategories()} />;
      }}
    </AdminScreen>
  );
}

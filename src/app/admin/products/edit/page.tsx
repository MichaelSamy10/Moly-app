import { AdminScreen } from "@/components/admin/Guard";
import { ProductForm } from "@/components/admin/ProductForm";
import { db } from "@/lib/admin/db";
import { readCategories, readScents } from "@/lib/admin/read";
import { rowToProduct } from "@/lib/store";

// /admin/products/edit: a new product. With ?slug=…: that product.
export default function EditProductPage({ searchParams }: PageProps<"/admin/products/edit">) {
  return (
    <AdminScreen title="Product" back="/admin/products">
      {async () => {
        const { slug } = await searchParams;
        const row = typeof slug === "string" ? await db().product.findUnique({ where: { slug } }) : null;
        if (slug && !row) return <p className="m-0">This product no longer exists.</p>;
        return <ProductForm key={row?.slug ?? "new"} product={row ? rowToProduct(row) : null} categories={await readCategories()} library={await readScents()} />;
      }}
    </AdminScreen>
  );
}

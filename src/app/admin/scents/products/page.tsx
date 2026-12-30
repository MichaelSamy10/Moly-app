import { AdminScreen } from "@/components/admin/Guard";
import { ScentProducts } from "@/components/admin/ScentsForm";
import { db } from "@/lib/admin/db";
import { readCategories, readScents } from "@/lib/admin/read";
import type { Scent } from "@/lib/content";
import { scentKey } from "@/lib/scents";

// /admin/scents/products?scent=…: tick the products that have this scent.
export default function ScentProductsPage({ searchParams }: PageProps<"/admin/scents/products">) {
  return (
    <AdminScreen title="Add scent to products" back="/admin/scents">
      {async () => {
        const { scent: key } = await searchParams;
        const scent = (await readScents()).find((s) => scentKey(s) === key);
        if (!scent) return <p className="m-0">This scent is no longer in the list.</p>;
        const categories = await readCategories();
        const rows = await db().product.findMany({
          orderBy: [{ category: "asc" }, { dateAdded: "desc" }, { position: "asc" }],
          select: { slug: true, name: true, category: true, scents: true },
        });
        const products = rows.map((r) => ({
          slug: r.slug,
          name: r.name,
          group: categories.find((c) => c.slug === r.category)?.label ?? "No category",
          has: (r.scents as unknown as Scent[]).some((s) => scentKey(s) === key),
        }));
        return (
          <>
            <p className="m-0 mb-4 text-lg font-semibold">{scent.en} {scent.gender && `(${scent.gender})`}</p>
            <ScentProducts key={scentKey(scent)} scent={scentKey(scent)} products={products} />
          </>
        );
      }}
    </AdminScreen>
  );
}

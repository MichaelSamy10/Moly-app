"use client";

import { useState } from "react";
import { deleteProduct, saveProduct } from "@/app/admin/content-actions";
import type { Category, Product } from "@/lib/content";
import type { LibraryScent } from "@/lib/scents";
import { Check, Field, List, Photos, useSave } from "./fields";
import { ScentPicker } from "./ScentPicker";
import { input, linkButton } from "./ui";

// Today on the admin's phone, as yyyy-MM-dd.
const today = () => new Date().toLocaleDateString("en-CA");

export function ProductForm({ product, categories, library }: { product: Product | null; categories: Category[]; library: LibraryScent[] }) {
  const [p, setP] = useState<Product & { category: string }>(() =>
    product
      ? { ...product, category: product.categories[0] ?? "" }
      : {
          slug: "", name: "", nameAr: "", categories: [], category: categories[0]?.slug ?? "", price: "", priceBefore: "",
          sizes: [], images: [], scents: [], description: "", descriptionAr: "", notes: "", notesAr: "", image: "",
          orderUrl: "", published: true, new: true, dateAdded: today(),
        },
  );
  const set = (patch: Partial<typeof p>) => setP((cur) => ({ ...cur, ...patch }));
  const { save, bar } = useSave();
  // A full page load, so the list shows the saved values.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  const toList = () => window.location.assign("/admin/products");

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        save(() => saveProduct(p, product?.slug ?? ""), toList);
      }}
    >
      <Check label="Published (visible on the site)" checked={p.published} onChange={(published) => set({ published })} />
      <Check label={'"New" badge'} checked={p.new} onChange={(v) => set({ new: v })} />
      <Field label="Name (English)" value={p.name} onChange={(name) => set({ name })} />
      <Field label="Name (Arabic)" value={p.nameAr} onChange={(nameAr) => set({ nameAr })} rtl />
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Category
        <select value={p.category} onChange={(e) => set({ category: e.target.value })} className={`${input} font-normal`}>
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.label}</option>
          ))}
        </select>
      </label>
      <Field label="Date added" type="date" value={p.dateAdded} onChange={(dateAdded) => set({ dateAdded })} />
      <Field label="Price" value={p.price} onChange={(price) => set({ price })} hint="A number, or a range like 120-150. Empty: size prices, or “Price on request”." />
      <Field label="Price before sale (optional)" value={p.priceBefore} onChange={(priceBefore) => set({ priceBefore })} hint="Higher than the price shows a Sale badge." />
      <Photos label="Card photo (home page)" value={p.image ? [p.image] : []} onChange={(v) => set({ image: v[0] ?? "" })} />
      <Photos label="Product page photos" multiple value={p.images} onChange={(images) => set({ images })} hint="The first is shown first. ← moves a photo earlier." />
      <List title="Sizes" items={p.sizes} onChange={(sizes) => set({ sizes })} add="Add size" empty={{ en: "", ar: "", price: "", priceBefore: "", soldOut: false }}>
        {(z, change) => (
          <>
            <Field label="Size (English)" value={z.en} onChange={(en) => change({ en })} />
            <Field label="Size (Arabic)" value={z.ar} onChange={(ar) => change({ ar })} rtl />
            <Field label="Price for this size" value={z.price} onChange={(price) => change({ price })} hint="Empty: the product price." />
            <Field label="Price before sale for this size" value={z.priceBefore} onChange={(priceBefore) => change({ priceBefore })} />
            <Check label="Sold out" checked={z.soldOut} onChange={(soldOut) => change({ soldOut })} />
          </>
        )}
      </List>
      <ScentPicker library={library} value={p.scents} onChange={(scents) => set({ scents })} />
      <Field label="Description (English)" multiline value={p.description} onChange={(description) => set({ description })} />
      <Field label="Description (Arabic)" multiline rtl value={p.descriptionAr} onChange={(descriptionAr) => set({ descriptionAr })} />
      <Field label="Scent notes (English)" multiline value={p.notes} onChange={(notes) => set({ notes })} />
      <Field label="Scent notes (Arabic)" multiline rtl value={p.notesAr} onChange={(notesAr) => set({ notesAr })} />
      <Field label="Custom order link (optional)" value={p.orderUrl} onChange={(orderUrl) => set({ orderUrl })} hint="Empty: WhatsApp." />
      {bar}
      {product && (
        <details className="mt-6">
          <summary className={linkButton}>Delete product</summary>
          <button type="button" className={`${linkButton} mt-2`} onClick={() => save(() => deleteProduct(product.slug), toList)}>
            Yes, delete “{product.name}” for good
          </button>
        </details>
      )}
    </form>
  );
}

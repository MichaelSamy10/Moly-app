"use client";

// Plain <a> links: full page loads, so editors never show old values.
import { useState } from "react";
import type { Category } from "@/lib/content";
import { button, input } from "./ui";

export type ProductRow = {
  slug: string; name: string; category: string; price: string; image: string; published: boolean; dateAdded: string;
};

export function ProductList({ products, categories }: { products: ProductRow[]; categories: Category[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const needle = q.trim().toLowerCase();
  const shown = products.filter((p) => (cat === "all" || p.category === cat) && (!needle || p.name.toLowerCase().includes(needle)));
  return (
    <>
      <a href="/admin/products/edit" className={`${button} self-start`}>Add product</a>
      <input type="search" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} className={input} />
      <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className={input}>
        <option value="all">All categories</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>{c.label}</option>
        ))}
      </select>
      <p className="m-0 text-muted">{shown.length} products</p>
      <div className="flex flex-col gap-2">
        {shown.map((p) => (
          <a key={p.slug} href={`/admin/products/edit?slug=${encodeURIComponent(p.slug)}`}
            className="flex items-center gap-4 rounded-[20px] bg-surface p-3 text-ink no-underline">
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" loading="lazy" className="h-16 w-16 flex-none rounded-2xl object-cover" />
            ) : (
              <span className="h-16 w-16 flex-none rounded-2xl bg-line" />
            )}
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold">{p.name}</span>
              <span className="text-sm text-muted">
                {[p.price, p.dateAdded, p.published ? "" : "Hidden"].filter(Boolean).join(" · ")}
              </span>
            </span>
          </a>
        ))}
      </div>
    </>
  );
}

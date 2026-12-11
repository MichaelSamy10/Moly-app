"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Category, Product } from "@/lib/content";
import { categoryLabel } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { useApp } from "./Providers";
import { ProductImage } from "./ProductImage";
import { Skeleton, markIfCached } from "./Skeleton";
import { formatPrice } from "@/lib/format";

// "All" or a category slug from content/categories.json.
type Cat = string;
// featured: the order products have in Pages CMS. newest: by "Date added", newest first.
type Sort = "featured" | "newest";

const field =
  "min-h-12 rounded-full border border-field bg-input px-3.5 text-[15px] text-ink";

export function Catalog({
  products,
  categories,
  siteName,
  titleImage,
  currency,
}: {
  products: Product[];
  categories: Category[];
  siteName: string;
  titleImage: string;
  currency: string;
}) {
  const { lang, t } = useApp();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat>("All");
  const [sort, setSort] = useState<Sort>("featured");
  const [titleLoaded, setTitleLoaded] = useState(false);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const catMatch = (p: Product) =>
      cat === "All" || p.categories.includes(cat);
    // Sorting is stable, so products with the same date (or none) keep their CMS order.
    const sorters = {
      featured: () => 0,
      newest: (a: Product, b: Product) =>
        (b.dateAdded || "").localeCompare(a.dateAdded || ""),
    };
    return products
      .filter(
        (p) =>
          catMatch(p) &&
          (!needle ||
            `${p.name} ${p.nameAr} ${p.categories.map((c) => categoryLabel({ ...p, categories: [c] }, categories, lang)).join(" ")}`
              .toLowerCase()
              .includes(needle)),
      )
      .sort(sorters[sort]);
  }, [products, categories, q, cat, sort, lang]);

  const clearAll = () => {
    setQ("");
    setCat("All");
    setSort("featured");
  };
  // Category buttons come from the categories folder, so a new category gets its own button automatically.
  const cats: [Cat, string][] = [
    ["All", t.all],
    ...categories.map((c): [Cat, string] => [
      c.slug,
      pick(lang, c.label, c.labelAr),
    ]),
  ];

  if (products.length === 0) {
    return (
      <main className="mx-auto max-w-[1200px] px-6 py-20 text-center">
        <p className="font-serif text-3xl font-semibold">{t.comingSoon}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-6 pb-20 pt-10">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="m-0 min-w-0 flex-[1_1_320px] font-serif text-[clamp(36px,6vw,56px)] font-semibold leading-[1.05]">
          <span className="relative inline-block max-w-full">
            {!titleLoaded && (
              <Skeleton className="h-[clamp(56px,8vw,96px)] w-[min(420px,80vw)]" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={markIfCached(setTitleLoaded)}
              src={titleImage}
              alt={siteName}
              onLoad={() => setTitleLoaded(true)}
              className={`block max-h-40 w-auto max-w-full object-contain transition-opacity duration-300 ${
                titleLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </span>
        </h1>
        <p className="m-0 text-[15px] text-muted">{t.count(list.length)}</p>
      </div>

      <div className="my-7 mb-9 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.searchPh}
          aria-label={t.searchPh}
          className="min-h-12 flex-[1_1_260px] rounded-full border border-field bg-input px-[18px] text-base text-ink"
        />
        {cats.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={cat === key}
            onClick={() => setCat(key)}
            className={`min-h-12 cursor-pointer rounded-full border border-accent px-5 text-[15px] font-medium ${
              cat === key
                ? "bg-accent text-on-accent"
                : "bg-transparent text-accent"
            }`}
          >
            {label}
          </button>
        ))}
        <div className="h-0 basis-full" />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label={t.sortLabel}
          className={`${field} cursor-pointer`}
        >
          <option value="featured">{t.sortFeatured}</option>
          <option value="newest">{t.sortNewest}</option>
        </select>
        {/* <button
          type="button"
          onClick={clearAll}
          className="min-h-12 cursor-pointer border-0 bg-transparent px-4 text-[15px] font-semibold text-accent underline"
        >
          {t.clearAll}
        </button> */}
      </div>

      {list.length === 0 && (
        <div className="mb-7 rounded-[28px] bg-surface px-6 py-16 text-center">
          <p className="mb-5 mt-0 font-serif text-[28px] font-semibold">
            {t.emptyMsg}
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="min-h-12 cursor-pointer rounded-full border-0 bg-btn px-6 text-[15px] font-semibold text-on-btn"
          >
            {t.clearFilters}
          </button>
        </div>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-6 gap-y-7">
        {list.map((p) => {
          const name = pick(lang, p.name, p.nameAr);
          return (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              className="group flex min-w-0 flex-col gap-2.5 no-underline"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px]">
                <ProductImage src={p.image} alt={name} label={t.shot} zoom />
                {p.new && (
                  <span className="absolute start-3 top-3 z-1 rounded-full bg-btn px-3 py-1 text-xs font-semibold uppercase tracking-[.1em] text-on-btn shadow-sm">
                    {t.newBadge}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold uppercase tracking-[.14em] text-accent">
                {categoryLabel(p, categories, lang)}
              </span>
              <span className="line-clamp-2 font-serif text-2xl font-semibold leading-[1.15] text-ink">
                {name}
              </span>
              <span className="text-base font-medium text-ink">
                {formatPrice(p.price, currency, t.priceOnRequest)}
              </span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

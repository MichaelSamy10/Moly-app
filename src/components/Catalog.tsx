"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Category, Product } from "@/lib/content";
import { cardPrice, cardPriceBefore, categoryLabel, onSale } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { useApp } from "./Providers";
import { ProductImage } from "./ProductImage";
import { Skeleton, markIfCached } from "./Skeleton";
import { formatPrice } from "@/lib/format";
import { track } from "@/lib/analytics";
import { savePlace, scrollBackTo, takeReturn } from "@/lib/return-place";
import { FaArrowDownWideShort, FaArrowUpWideShort } from "react-icons/fa6";

// "All" or a category slug from content/categories.json.
type Cat = string;

// Phones only: 1 or 2 products per row, picked with the buttons next to the
// product count (2 by default). Saved in the browser so it stays when they come back.
// Tablets and computers always fit as many 220px-wide cards per row as there is room for.
type Cols = 1 | 2;
const COLS_KEY = "moly-cols";
const colsListeners = new Set<() => void>();
const subscribeCols = (cb: () => void) => {
  colsListeners.add(cb);
  return () => {
    colsListeners.delete(cb);
  };
};
const readCols = (): Cols => {
  try {
    return localStorage.getItem(COLS_KEY) === "1" ? 1 : 2;
  } catch {
    return 2;
  }
};
const saveCols = (c: Cols) => {
  try {
    localStorage.setItem(COLS_KEY, String(c));
  } catch {}
  colsListeners.forEach((l) => l());
};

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
  const [titleLoaded, setTitleLoaded] = useState(false);
  // When the title image is missing or fails to load, show the site name instead.
  const [titleOk, setTitleOk] = useState(Boolean(titleImage));
  const cols = useSyncExternalStore<Cols>(subscribeCols, readCols, () => 2);
  const two = cols === 2;

  // Newest first (by Date added in the CMS) or oldest first; not saved, starts at newest.
  const [oldestFirst, setOldestFirst] = useState(false);

  // Coming back with "Back to all products": restore the category, search, order
  // and scroll position saved when the card was tapped (see lib/return-place.ts).
  useEffect(() => {
    const place = takeReturn();
    if (!place) return;
    requestAnimationFrame(() => {
      setCat(place.cat);
      setQ(place.q);
      setOldestFirst(place.oldestFirst);
      scrollBackTo(place.y);
    });
  }, []);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const catMatch = (p: Product) =>
      cat === "All" || p.categories.includes(cat);
    // Products come newest first (see getProducts in products-server.ts).
    const shown = products.filter(
      (p) =>
        catMatch(p) &&
        (!needle ||
          `${p.name} ${p.nameAr} ${p.categories.map((c) => categoryLabel({ ...p, categories: [c] }, categories, lang)).join(" ")}`
            .toLowerCase()
            .includes(needle)),
    );
    // Oldest first: sort by date only; the sort is stable, so products with the same
    // date keep their Pages CMS order.
    return oldestFirst
      ? [...shown].sort((a, b) => (a.dateAdded || "").localeCompare(b.dateAdded || ""))
      : shown;
  }, [products, categories, q, cat, lang, oldestFirst]);

  const clearAll = () => {
    setQ("");
    setCat("All");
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
    <main className="mx-auto max-w-[1200px] px-6 pb-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="m-0 min-w-0 flex-[1_1_320px] font-serif text-[clamp(36px,6vw,56px)] font-semibold leading-[1.05]">
          {titleOk ? (
            <span
              className={`relative inline-block max-w-full ${titleLoaded ? "" : "h-40 min-w-40"}`}
            >
              {!titleLoaded && <Skeleton className="absolute inset-0" />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={markIfCached(setTitleLoaded, () => setTitleOk(false))}
                src={titleImage}
                alt={siteName}
                onLoad={() => setTitleLoaded(true)}
                onError={() => setTitleOk(false)}
                className={`block max-h-40 w-auto max-w-full object-contain transition-opacity duration-300 ${
                  titleLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </span>
          ) : (
            siteName.split(" ")[0]
          )}
        </h1>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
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
        {/* <button
          type="button"
          onClick={clearAll}
          className="min-h-12 cursor-pointer border-0 bg-transparent px-4 text-[15px] font-semibold text-accent underline"
        >
          {t.clearAll}
        </button> */}
      </div>

      {/* Product count, and on phones the one/two per row buttons, right above the products. */}
      <div className="mb-4 flex min-h-11 items-center justify-between gap-3">
        <p className="m-0 text-[15px] text-muted">{t.count(list.length)}</p>
        <div className="flex items-center gap-2">
          {/* Newest / oldest first: one button, each tap switches. It names what a tap gives:
              "Oldest first" while the newest are shown, "Newest first" while the oldest are. */}
          <button
            type="button"
            onClick={() => setOldestFirst((v) => !v)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-transparent px-4 text-sm font-semibold text-accent"
          >
            {oldestFirst ? <FaArrowDownWideShort aria-hidden /> : <FaArrowUpWideShort aria-hidden />}
            {oldestFirst ? t.newest : t.oldest}
          </button>
          {/* Phones only: one or two products per row. */}
          <div className="flex gap-1 sm:hidden">
            {([1, 2] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => saveCols(c)}
                aria-pressed={cols === c}
                aria-label={c === 1 ? t.oneCol : t.twoCols}
                title={c === 1 ? t.oneCol : t.twoCols}
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-0 ${
                  cols === c ? "bg-surface text-ink" : "bg-transparent text-muted"
                }`}
              >
                <ColsIcon cols={c} />
              </button>
            ))}
          </div>
        </div>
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

      <div
        className={`grid sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-x-6 sm:gap-y-7 ${
          two ? "grid-cols-2 gap-x-3 gap-y-6" : "grid-cols-1 gap-y-7"
        }`}
      >
        {list.map((p) => {
          const name = pick(lang, p.name, p.nameAr);
          return (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              onClick={() => {
                track("product_click", p.name);
                // Lets the product page's Back link return here, to the same place.
                savePlace({ slug: p.slug, y: window.scrollY, cat, q, oldestFirst });
              }}
              className="group flex min-w-0 flex-col gap-2.5 no-underline"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px]">
                <ProductImage src={p.image} alt={name} label={t.shot} zoom />
                {(p.new || onSale(p)) && (
                  <span className="absolute start-3 top-3 z-1 flex flex-wrap gap-1.5">
                    {p.new && (
                      <span className="rounded-full bg-btn px-3 py-1 text-xs font-semibold uppercase tracking-[.1em] text-on-btn shadow-sm">
                        {t.newBadge}
                      </span>
                    )}
                    {onSale(p) && (
                      <span className="rounded-full bg-sale px-3 py-1 text-xs font-semibold uppercase tracking-[.1em] text-on-sale shadow-sm">
                        {t.saleBadge}
                      </span>
                    )}
                  </span>
                )}
              </div>
              <span
                className={`font-semibold uppercase text-accent sm:text-xs sm:tracking-[.14em] ${
                  two ? "text-[11px] tracking-[.1em]" : "text-xs tracking-[.14em]"
                }`}
              >
                {categoryLabel(p, categories, lang)}
              </span>
              <span
                className={`line-clamp-2 font-serif font-semibold leading-[1.15] text-ink sm:text-2xl ${
                  two ? "text-xl" : "text-2xl"
                }`}
              >
                {name}
              </span>
              <span className={`flex flex-wrap items-baseline gap-x-2 font-medium text-ink sm:text-base ${two ? "text-sm" : "text-base"}`}>
                <span>{formatPrice(cardPrice(p), currency, t.priceOnRequest)}</span>
                {cardPriceBefore(p) && (
                  <s className={`font-normal text-muted sm:text-sm ${two ? "text-xs" : "text-sm"}`}>
                    <span className="sr-only">{t.priceBeforeLabel}: </span>
                    {formatPrice(cardPriceBefore(p), currency, "")}
                  </s>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

// Icon for the products-per-row buttons: one big square, or four small ones.
function ColsIcon({ cols }: { cols: 1 | 2 }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {cols === 1 ? (
        <rect x="3" y="3" width="14" height="14" rx="2.5" />
      ) : (
        <>
          <rect x="2.5" y="2.5" width="6" height="6" rx="1.5" />
          <rect x="11.5" y="2.5" width="6" height="6" rx="1.5" />
          <rect x="2.5" y="11.5" width="6" height="6" rx="1.5" />
          <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" />
        </>
      )}
    </svg>
  );
}

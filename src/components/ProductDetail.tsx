"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { markReturn } from "@/lib/return-place";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { categoryLabel, sizePriceBefore, type Category, type Product } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";
import { track } from "@/lib/analytics";
import { useApp } from "./Providers";
import { ProductGallery } from "./ProductGallery";

export function ProductDetail({
  product: p,
  categories,
  currency,
  siteUrl,
  whatsappNumber,
}: {
  product: Product;
  categories: Category[];
  currency: string;
  siteUrl: string;
  whatsappNumber: string;
}) {
  const { lang, t } = useApp();
  const router = useRouter();
  const [sizeIdx, setSizeIdx] = useState(0);
  // Scents are shown in groups: for women, for men, then any with no group chosen in the dashboard.
  // Each group keeps the saved order; i is the scent's place in p.scents.
  const scentGroups = (
    [
      { key: "women", title: t.scentWomen },
      { key: "men", title: t.scentMen },
      { key: "", title: t.scent },
    ] as const
  )
    .map((g) => ({
      ...g,
      items: p.scents.map((s, i) => ({ s, i })).filter(({ s }) => s.gender === g.key),
    }))
    .filter((g) => g.items.length > 0);
  // The customer can pick several scents; at least one stays picked (the first shown by default).
  const firstScent = scentGroups.length > 0 ? [scentGroups[0].items[0].i] : [];
  const [scentIdxs, setScentIdxs] = useState<number[]>(firstScent);
  // Next.js keeps a page you left in memory, choices and scroll position included.
  // Reset on leaving, so opening the product again starts fresh: first photo, first
  // size, first scent.
  const [visit, setVisit] = useState(0);
  useLayoutEffect(
    () => () => {
      setSizeIdx(0);
      setScentIdxs(firstScent);
      setVisit((v) => v + 1);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs only when the page is hidden
    [],
  );
  const toggleScent = (i: number) =>
    setScentIdxs((cur) =>
      cur.includes(i)
        ? cur.length > 1
          ? cur.filter((x) => x !== i)
          : cur
        : [...cur, i].sort((a, b) => a - b),
    );

  const name = pick(lang, p.name, p.nameAr);
  const sizes = p.sizes.map((s) => pick(lang, s.en, s.ar));
  const activeSize = sizes[sizeIdx] ?? "";
  const scents = p.scents.map((s) => pick(lang, s.en, s.ar));
  // The product's photos, or the card photo when it has none. Size and scent don't change them.
  const gallery = p.images.length > 0 ? p.images : p.image ? [p.image] : [];
  // The picked size's price, or the product price when the size has none.
  const price = p.sizes[sizeIdx]?.price || p.price;
  const priceText = formatPrice(price, currency, t.priceOnRequest);
  // Price before sale for the picked size (crossed out, with a "Sale" badge); "" when none.
  const before = sizePriceBefore(p, sizeIdx);
  const beforeText = before ? formatPrice(before, currency, "") : "";
  const notes = pick(lang, p.notes, p.notesAr);
  // Ordering is off when the picked size or any picked scent is sold out.
  const soldOut =
    p.sizes[sizeIdx]?.soldOut === true ||
    scentIdxs.some((i) => p.scents[i]?.soldOut === true);

  // Full product link for the WhatsApp message. Uses the website address from the dashboard,
  // or the current site address when that is not set (empty on the server, so no mismatch).
  const currentOrigin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const base = (siteUrl || currentOrigin).replace(/\/$/, "");
  const productUrl = `${base}/products/${p.slug}`;

  // A custom link set in the dashboard wins; otherwise build a WhatsApp message (orderMsg in i18n.ts).
  // The picked scents are listed by group: for women, for men, then any with no group.
  const pickedIn = (g: string) =>
    scentIdxs.filter((i) => p.scents[i]?.gender === g).map((i) => scents[i]);
  const message = t.orderMsg({
    name,
    category: categoryLabel(p, categories, lang),
    size: activeSize,
    women: pickedIn("women"),
    men: pickedIn("men"),
    other: pickedIn(""),
    price: priceText,
    priceBefore: beforeText,
    url: productUrl,
  });
  const orderUrl =
    p.orderUrl ||
    `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

  return (
    <main className="mx-auto max-w-[1200px] px-6 pb-20 pt-8">
      <Link
        href="/"
        onClick={(e) => {
          // Opened from a product card: go back like the phone's back button, and the
          // home page puts back the same place, category, search and order itself
          // (see lib/return-place.ts). Otherwise (a shared link, a new tab) it opens
          // the home page as usual.
          if (markReturn(p.slug) && window.history.length > 1) {
            e.preventDefault();
            router.back();
          }
        }}
        className="inline-flex min-h-11 items-center text-[15px] font-semibold text-accent no-underline"
      >
        {t.back}
      </Link>
      <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] items-start gap-10">
        <div>
          <ProductGallery key={visit} images={gallery} alt={name} label={t.shot} />
        </div>

        <div className="flex max-w-[480px] flex-col gap-[18px]">
          <span className="text-[13px] font-semibold uppercase tracking-[.14em] text-accent">
            {categoryLabel(p, categories, lang)}
          </span>
          <h1 className="m-0 font-serif text-[clamp(36px,5vw,52px)] font-semibold leading-[1.05]">
            {name}
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <p className="m-0 text-[28px] font-medium">{priceText}</p>
            {beforeText && (
              <>
                <s className="text-lg text-muted">
                  <span className="sr-only">{t.priceBeforeLabel}: </span>
                  {beforeText}
                </s>
                <span className="rounded-full bg-sale px-3 py-1 text-xs font-semibold uppercase tracking-[.1em] text-on-sale">
                  {t.saleBadge}
                </span>
              </>
            )}
            {soldOut && (
              <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold uppercase tracking-[.1em] text-bg">
                {t.soldOut}
              </span>
            )}
          </div>

          {sizes.length > 0 && (
            <div>
              <p className="mb-2.5 mt-0 text-[13px] font-semibold uppercase tracking-[.14em] text-accent">
                {t.size}
              </p>
              <div role="tablist" className="flex flex-wrap gap-2.5">
                {sizes.map((label, i) => (
                  <button
                    key={label + i}
                    role="tab"
                    type="button"
                    aria-selected={i === sizeIdx}
                    onClick={() => setSizeIdx(i)}
                    className={`relative min-h-12 cursor-pointer overflow-hidden rounded-full border border-accent px-[22px] text-[15px] font-semibold ${
                      i === sizeIdx
                        ? "bg-accent text-on-accent"
                        : "bg-transparent text-accent"
                    } ${p.sizes[i].soldOut ? "opacity-60" : ""}`}
                  >
                    {label}
                    {p.sizes[i].soldOut && <SoldOutLine label={t.soldOut} />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {scentGroups.map((g) => (
            <div key={g.key || "other"}>
              <p className="mb-2.5 mt-0 text-[13px] font-semibold uppercase tracking-[.14em] text-accent">
                {g.title}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {g.items.map(({ s, i }) => (
                  <button
                    key={scents[i] + i}
                    type="button"
                    aria-pressed={scentIdxs.includes(i)}
                    onClick={() => toggleScent(i)}
                    className={`relative min-h-12 cursor-pointer overflow-hidden rounded-full border border-accent px-[22px] text-[15px] font-semibold ${
                      scentIdxs.includes(i)
                        ? "bg-accent text-on-accent"
                        : "bg-transparent text-accent"
                    } ${s.soldOut ? "opacity-60" : ""}`}
                  >
                    {scents[i]}
                    {s.soldOut && <SoldOutLine label={t.soldOut} />}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <p className="m-0 whitespace-pre-line text-[17px] leading-[1.6]">
            {pick(lang, p.description, p.descriptionAr)}
          </p>

          {soldOut ? (
            <button
              type="button"
              disabled
              className="inline-flex min-h-[52px] cursor-not-allowed items-center justify-center gap-2.5 self-start rounded-full border-0 bg-btn px-7 text-base font-semibold text-on-btn opacity-50"
            >
              <FaWhatsapp className="text-xl" />
              {t.order}
            </button>
          ) : (
            <a
              href={orderUrl}
              onClick={() => track("order_click", p.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 self-start rounded-full bg-btn px-7 text-base font-semibold text-on-btn no-underline hover:text-on-btn hover:brightness-105"
            >
              <FaWhatsapp className="text-xl" />
              {t.order}
            </a>
          )}

          {notes && (
            <div className="rounded-[20px] bg-surface px-[22px] py-5">
              <p className="mb-1.5 mt-0 text-[13px] font-semibold uppercase tracking-[.14em] text-accent">
                {t.notes}
              </p>
              <p className="m-0 whitespace-pre-line text-base leading-[1.5]">{notes}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

// Diagonal line across a sold-out size or scent button. The button can still be tapped.
function SoldOutLine({ label }: { label: string }) {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.75px),currentColor_50%,transparent_calc(50%+0.75px))]"
      />
      <span className="sr-only">{`, ${label}`}</span>
    </>
  );
}

"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { categoryLabel, type Category, type Product } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";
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
  // Start on the first size that is not sold out (or the first size when all are).
  const [sizeIdx, setSizeIdx] = useState(() =>
    Math.max(0, p.sizes.findIndex((s) => !s.soldOut)),
  );
  // No scent is picked until the customer taps one; tapping it again clears it.
  const [scentIdx, setScentIdx] = useState<number | null>(null);

  const name = pick(lang, p.name, p.nameAr);
  const sizes = p.sizes.map((s) => pick(lang, s.en, s.ar));
  const activeSize = sizes[sizeIdx] ?? "";
  const scents = p.scents.map((s) => pick(lang, s.en, s.ar));
  const activeScent = scentIdx === null ? "" : (scents[scentIdx] ?? "");
  // The selected size's photos, or the product photo when that size has none.
  const sizeImages = p.sizes[sizeIdx]?.images ?? [];
  const gallery = sizeImages.length > 0 ? sizeImages : p.image ? [p.image] : [];
  const priceText = formatPrice(p.price, currency, t.priceOnRequest);
  const notes = pick(lang, p.notes, p.notesAr);
  // Ordering is off when the product, or the size shown, is sold out.
  const soldOut = p.soldOut || p.sizes[sizeIdx]?.soldOut === true;

  // Full product link for the WhatsApp message. Uses the website address from the CMS,
  // or the current site address when that is not set (empty on the server, so no mismatch).
  const currentOrigin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const base = (siteUrl || currentOrigin).replace(/\/$/, "");
  const productUrl = `${base}/products/${p.slug}`;

  // A custom link set in the CMS wins; otherwise build a WhatsApp message.
  const message = t.orderMsg(
    name,
    [activeSize, activeScent, priceText],
    productUrl,
  );
  const orderUrl =
    p.orderUrl ||
    `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;

  return (
    <main className="mx-auto max-w-[1200px] px-6 pb-20 pt-8">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center text-[15px] font-semibold text-accent no-underline"
      >
        {t.back}
      </Link>
      <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] items-start gap-10">
        <div>
          {/* Keyed by size so picking another size starts at its first photo. */}
          <ProductGallery
            key={sizeIdx}
            images={gallery}
            alt={name}
            label={`${t.shot} · ${activeSize}`}
          />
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
                    disabled={p.sizes[i].soldOut}
                    title={p.sizes[i].soldOut ? t.soldOut : undefined}
                    onClick={() => setSizeIdx(i)}
                    className={`min-h-12 cursor-pointer rounded-full border border-accent px-[22px] text-[15px] font-semibold disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                      i === sizeIdx
                        ? "bg-accent text-on-accent"
                        : "bg-transparent text-accent"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {scents.length > 0 && (
            <div>
              <p className="mb-2.5 mt-0 text-[13px] font-semibold uppercase tracking-[.14em] text-accent">
                {t.scent}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {scents.map((label, i) => (
                  <button
                    key={label + i}
                    type="button"
                    aria-pressed={i === scentIdx}
                    disabled={p.scents[i].soldOut}
                    title={p.scents[i].soldOut ? t.soldOut : undefined}
                    onClick={() => setScentIdx(i === scentIdx ? null : i)}
                    className={`min-h-12 cursor-pointer rounded-full border border-accent px-[22px] text-[15px] font-semibold disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                      i === scentIdx
                        ? "bg-accent text-on-accent"
                        : "bg-transparent text-accent"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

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
              <p className="m-0 text-base leading-[1.5]">{notes}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

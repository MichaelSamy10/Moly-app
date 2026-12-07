"use client";

import Link from "next/link";
import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { categoryLabel, type Category, type Product } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";
import { useApp } from "./Providers";
import { ProductImage } from "./ProductImage";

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
  const [sizeIdx, setSizeIdx] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);

  const name = pick(lang, p.name, p.nameAr);
  const sizes = p.sizes.map((s) => pick(lang, s.en, s.ar));
  const activeSize = sizes[sizeIdx] ?? "";
  const priceText = formatPrice(p.price, currency, t.priceOnRequest);
  const notes = pick(lang, p.notes, p.notesAr);

  // A custom link set in the CMS wins; otherwise build a WhatsApp message.
  const message = t.orderMsg(
    name,
    activeSize,
    priceText,
    `${siteUrl}/products/${p.slug}`,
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
          <div className="aspect-[4/5] overflow-hidden rounded-[28px]">
            <ProductImage
              key={imgIdx}
              src={p.images[imgIdx]}
              alt={name}
              label={`${t.shot} · ${activeSize}`}
            />
          </div>
          {p.images.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {p.images.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  aria-current={i === imgIdx}
                  aria-label={`${name} ${i + 1}`}
                  className={`h-20 w-16 cursor-pointer overflow-hidden rounded-xl border-2 bg-surface p-0 ${i === imgIdx ? "border-accent" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex max-w-[480px] flex-col gap-[18px]">
          <span className="text-[13px] font-semibold uppercase tracking-[.14em] text-accent">
            {categoryLabel(p, categories, lang)}
          </span>
          <h1 className="m-0 font-serif text-[clamp(36px,5vw,52px)] font-semibold leading-[1.05]">
            {name}
          </h1>
          <p className="m-0 text-[28px] font-medium">{priceText}</p>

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
                    className={`min-h-12 cursor-pointer rounded-full border border-accent px-[22px] text-[15px] font-semibold ${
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

          <p className="m-0 whitespace-pre-line text-[17px] leading-[1.6]">
            {pick(lang, p.description, p.descriptionAr)}
          </p>

          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[52px] items-center justify-center gap-2.5 self-start rounded-full bg-btn px-7 text-base font-semibold text-on-btn no-underline hover:text-on-btn hover:brightness-105"
          >
            <FaWhatsapp className="text-xl" />
            {t.order}
          </a>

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

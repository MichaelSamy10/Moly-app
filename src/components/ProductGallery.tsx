"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { useApp } from "./Providers";
import { ProductImage } from "./ProductImage";

// Carousel of the product's photos on the product page. Swipe on touch screens,
// use the arrows (the back arrow is disabled on the first photo, the next arrow
// on the last; it doesn't wrap around), or tap a thumbnail in the row underneath (the row scrolls
// sideways when there are many). With one photo it shows just that photo.
export function ProductGallery({
  images,
  alt,
  label,
}: {
  images: string[];
  alt: string;
  label: string;
}) {
  const { t } = useApp();
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const slides = images.length > 0 ? images : [""];
  const many = slides.length > 1;

  // In Arabic the page runs right to left, so scrolling forward is a negative scrollLeft.
  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    // The carousel has a start and an end: it doesn't wrap around.
    const next = Math.min(Math.max(i, 0), slides.length - 1);
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollTo({ left: sign * next * el.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    setIdx(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };

  // Keep the current thumbnail in view: scroll the thumbnail row (only the row,
  // not the page) so it sits in the middle. Relative scrolling works in Arabic too.
  useEffect(() => {
    const row = strip.current;
    const thumb = row?.children[idx] as HTMLElement | undefined;
    if (!row || !thumb) return;
    const r = row.getBoundingClientRect();
    const b = thumb.getBoundingClientRect();
    row.scrollBy({ left: b.left + b.width / 2 - (r.left + r.width / 2), behavior: "smooth" });
  }, [idx]);

  const arrow =
    "absolute top-1/2 z-1 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-bg/85 text-ink shadow-sm backdrop-blur hover:bg-bg disabled:cursor-default disabled:opacity-40 disabled:hover:bg-bg/85";
  const atStart = idx === 0;
  const atEnd = idx === slides.length - 1;

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((src, i) => (
            <div
              key={src + i}
              className="h-full w-full shrink-0 snap-start"
              aria-hidden={many && i !== idx}
            >
              <ProductImage src={src || undefined} alt={alt} label={label} />
            </div>
          ))}
        </div>

        {many && (
          <>
            <button
              type="button"
              onClick={() => goTo(idx - 1)}
              disabled={atStart}
              aria-label={t.prevImage}
              className={`${arrow} start-3`}
            >
              <FaChevronLeft className="rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => goTo(idx + 1)}
              disabled={atEnd}
              aria-label={t.nextImage}
              className={`${arrow} end-3`}
            >
              <FaChevronRight className="rtl:rotate-180" />
            </button>
          </>
        )}
      </div>

      {/* Room around the thumbnails for the current one's outline (ring + offset = 4px), so the row
          doesn't cut it off; -mx keeps the thumbnails lined up with the big photo. */}
      {many && (
        <div
          ref={strip}
          className="-mx-1.5 mt-1.5 flex gap-2.5 overflow-x-auto overscroll-x-contain p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t.showImage(i + 1)}
              aria-current={i === idx}
              className={`aspect-[4/5] w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-0 bg-transparent p-0 transition ${
                i === idx
                  ? "opacity-100 ring-2 ring-accent ring-offset-2 ring-offset-bg"
                  : "opacity-60 hover:opacity-100"
              }`}
            >
              <ProductImage src={src || undefined} alt="" label="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

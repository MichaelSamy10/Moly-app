"use client";

import { useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { useApp } from "./Providers";
import { ProductImage } from "./ProductImage";

// Carousel of a size's photos on the product page. Swipe on touch screens,
// or use the arrows and dots. With one photo it shows just that photo.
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
  const [idx, setIdx] = useState(0);
  const slides = images.length > 0 ? images : [""];
  const many = slides.length > 1;

  // In Arabic the page runs right to left, so scrolling forward is a negative scrollLeft.
  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + slides.length) % slides.length;
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollTo({ left: sign * next * el.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    setIdx(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };

  const arrow =
    "absolute top-1/2 z-1 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-bg/85 text-ink shadow-sm backdrop-blur hover:bg-bg";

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
              aria-label={t.prevImage}
              className={`${arrow} start-3`}
            >
              <FaChevronLeft className="rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => goTo(idx + 1)}
              aria-label={t.nextImage}
              className={`${arrow} end-3`}
            >
              <FaChevronRight className="rtl:rotate-180" />
            </button>
          </>
        )}
      </div>

      {many && (
        <div className="mt-3 flex justify-center gap-2">
          {slides.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t.showImage(i + 1)}
              aria-current={i === idx}
              className="flex h-6 w-6 cursor-pointer items-center justify-center border-0 bg-transparent p-0"
            >
              <span
                className={`block h-2 rounded-full transition-all ${
                  i === idx ? "w-5 bg-accent" : "w-2 bg-line"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

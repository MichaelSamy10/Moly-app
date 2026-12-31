"use client";

import { useState } from "react";
import { Skeleton, markIfCached } from "./Skeleton";

// Shows the dashboard image when there is one; a pulsing skeleton while it loads;
// otherwise the striped placeholder with a label (no label: just the stripes).
export function ProductImage({ src, alt, label, zoom }: { src?: string; alt: string; label: string; zoom?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const showImg = !!src && !failed;
  const loading = showImg && !loaded;
  return (
    <div
      className={`flex h-full w-full items-center justify-center overflow-hidden ${
        loading ? "relative" : "tile-bg"
      }`}
    >
      {loading && <Skeleton className="absolute inset-0 rounded-none" />}
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={markIfCached(setLoaded)}
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${
            zoom ? "group-hover:scale-[1.03]" : ""
          }`}
        />
      ) : label ? (
        <span
          className={`rounded-lg bg-chip px-2.5 py-1.5 text-center text-[13px] text-accent transition-transform duration-400 ${
            zoom ? "group-hover:scale-[1.03]" : ""
          }`}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}

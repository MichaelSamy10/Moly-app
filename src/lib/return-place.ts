// "Back to all products" returns to the same place on the home page.
// Tapping a product card saves where the visitor was (scroll position, category,
// search, newest/oldest order) in sessionStorage. The product page's Back link marks
// it for return, and the home page then restores it itself, so it works even when
// the phone's browser forgets the scroll position (for example after Chrome reloads
// the tab when the visitor comes back from WhatsApp). See docs/features/product-page.md.

export type Place = { slug: string; y: number; cat: string; q: string; oldestFirst: boolean };

const SAVED = "moly-back"; // set when a card is tapped
const RETURN = "moly-return"; // set when Back is tapped on that product

export function savePlace(place: Place) {
  try {
    sessionStorage.setItem(SAVED, JSON.stringify(place));
  } catch {}
}

// On the product page's Back link: true when this product was opened from a card,
// and the place is then kept for the home page to restore.
export function markReturn(slug: string): boolean {
  try {
    const raw = sessionStorage.getItem(SAVED);
    sessionStorage.removeItem(SAVED);
    const place = raw ? (JSON.parse(raw) as Place) : null;
    if (place?.slug !== slug) return false;
    sessionStorage.setItem(RETURN, JSON.stringify(place));
    return true;
  } catch {
    return false;
  }
}

// On the home page: the place to go back to, once (it is removed when read).
export function takeReturn(): Place | null {
  try {
    const raw = sessionStorage.getItem(RETURN);
    sessionStorage.removeItem(RETURN);
    const place = raw ? (JSON.parse(raw) as Place) : null;
    return place && typeof place.y === "number" ? place : null;
  } catch {
    return null;
  }
}

// Scroll to y, trying again on the next frames while the page is still filling in
// (images and the product grid can take a moment), for at most 1.5 seconds. Stops
// as soon as the visitor touches or scrolls the page themselves.
export function scrollBackTo(y: number) {
  const end = performance.now() + 1500;
  let stop = false;
  let settled = 0;
  const cancel = () => {
    stop = true;
  };
  const opts = { once: true, passive: true } as const;
  window.addEventListener("touchstart", cancel, opts);
  window.addEventListener("wheel", cancel, opts);
  const step = () => {
    if (stop) return;
    if (Math.abs(window.scrollY - y) > 2) {
      settled = 0;
      window.scrollTo({ top: y, behavior: "instant" });
    } else settled++;
    if (settled < 10 && performance.now() < end) requestAnimationFrame(step);
    else {
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("wheel", cancel);
    }
  };
  requestAnimationFrame(step);
}

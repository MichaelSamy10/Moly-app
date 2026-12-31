// Pulsing placeholder shown while an image from the dashboard is still loading.
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-lg bg-surface motion-safe:animate-pulse ${className}`}
    />
  );
}

// Ref callback for a uploaded image. If the image finished loading before React
// attached its onLoad handler (for example from the browser cache), mark it loaded.
// If it already failed and `setFailed` is given, mark it failed.
export function markIfCached(
  setLoaded: (v: boolean) => void,
  setFailed?: () => void,
) {
  return (el: HTMLImageElement | null) => {
    if (!el?.complete) return;
    if (el.naturalWidth > 0) setLoaded(true);
    else setFailed?.();
  };
}

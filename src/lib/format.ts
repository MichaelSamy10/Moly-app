// Prices are text from the CMS: a number ("150") or a range with a dash ("120-150").
export function formatPrice(price: string, currency: string, onRequest: string) {
  const parts = price.split(/[-–]/).map((x) => x.trim().replace(/,/g, ""));
  const nums = parts.map(Number);
  if (!price.trim()) return onRequest;
  // Codes like "EGP" get a space ("EGP 30"); symbols like "$" stay attached ("$30").
  // Whole numbers show no decimals ("100", not "100.00"); a real fraction keeps up to 2 ("12.5").
  const separator = /[A-Za-z]$/.test(currency) ? " " : "";
  // Text that isn't a number or a number range is shown as typed.
  if (nums.some((n) => Number.isNaN(n))) return currency + separator + price.trim();
  if (nums.every((n) => !n)) return onRequest;
  return (
    currency +
    separator +
    nums
      .map((n) => n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }))
      .join(" - ")
  );
}

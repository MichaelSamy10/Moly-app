export function formatPrice(price: number, currency: string, onRequest: string) {
  if (!price || price <= 0) return onRequest;
  // Codes like "EGP" get a space ("EGP 30.00"); symbols like "$" stay attached ("$30.00").
  const separator = /[A-Za-z]$/.test(currency) ? " " : "";
  return currency + separator + price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

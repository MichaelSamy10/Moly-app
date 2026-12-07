export function formatPrice(price: number, currency: string, onRequest: string) {
  if (!price || price <= 0) return onRequest;
  return currency + price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

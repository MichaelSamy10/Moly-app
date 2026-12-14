import { sendGAEvent } from "@next/third-parties/google";

// Sends a Google Analytics event, only when Analytics is on (a Measurement ID is set in
// the CMS site settings, so the layout loaded it). Otherwise does nothing.
// Events: product_click (a product card on the home page), order_click (the order button).
// product_name is always the English name, so both languages count as one product.
export function track(event: "product_click" | "order_click", productName: string) {
  if (typeof window === "undefined" || !("dataLayer" in window)) return;
  sendGAEvent("event", event, { product_name: productName });
}

# Prices

## Format

Prices are text in the CMS, so they can hold a single number (`150`) or a range with a dash (`120-150`). `formatPrice(price, currency, onRequest)` in `src/lib/format.ts`:

- Adds the currency from site settings (`content/site.json` → `currency`). A code such as `EGP` gets a space ("EGP 150.00"); a symbol such as `$` stays attached ("$150.00").
- Shows numbers with two decimals and thousands commas: `1500` → "EGP 1,500.00". A range shows as "EGP 120.00 - 150.00".
- Text that isn't a number or range is shown as typed, after the currency.
- An empty price, or `0`, shows "Price on request" (`priceOnRequest` in `src/lib/i18n.ts`, Arabic "السعر عند الطلب").

History: the owner once asked to drop the `.00` (show "100", not "100.00"). That change was merged and then reverted at their request. If asked again, change `minimumFractionDigits` to `0` and keep `maximumFractionDigits: 2`.

Older products saved prices as numbers; `priceText()` in `src/lib/content.ts` converts them to text.

## Price is optional

`price` is not required in `.pages.yml`. A product can have:

- **A product price:** shown on its card, and on its page unless the picked size has its own price.
- **Size prices only:** each size in `sizes` can have a `price`. On the product page, the picked size's price shows, or the product price when that size has none. The customer can pick several sizes: the page then shows the total of their prices (each size's price, or the product price for a size without one). If any of those prices is a range or text rather than a plain number, the prices are listed with "+" instead of added up.
- **No price at all:** "Price on request".

## Card price

The product card on the home page uses `cardPrice(p)` in `src/lib/content.ts`:

1. The product `price` when set.
2. Otherwise the lowest to highest size price, e.g. sizes `120` and `150` (or `120-150`) → "EGP 120.00 - 150.00"; one distinct price → "EGP 120.00".
3. Otherwise empty → "Price on request".

## WhatsApp message

The order message includes the price text shown on the product page (see [product-page.md](product-page.md)).

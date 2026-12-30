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
- **Size prices only:** each size in `sizes` can have a `price`. On the product page, the picked size's price shows, or the product price when that size has none.
- **No price at all:** "Price on request".

## Sale price (price before sale)

Optional `priceBefore` on the product and on each size (CMS: "Price before sale"). Helpers in `src/lib/content.ts`:

- `salePrice(price, before)`: the sale shows only when both are numbers (or ranges) and the price before sale is **higher** than the price (lowest numbers compared). Otherwise it is ignored, so a typo can't show a wrong sale.
- **Product page** (`sizePriceBefore(p, i)`): for the picked size. A size with its own price uses its own price before sale, or the product's when the size costs the same as the product price. A size without a price uses the product price, with the size's price before sale or else the product's. Shows the price, the price before sale crossed out, and a "Sale" badge (`saleBadge` in `i18n.ts`, Arabic "خصم").
- **Card** (`cardPriceBefore(p)`): crossed-out price next to the card price, matching `cardPrice()`. `onSale(p)` shows the "Sale" badge on the photo (next to "New") when the product or any size is on sale.
- **WhatsApp message:** the price line adds "(instead of ~EGP 150.00~)", which WhatsApp shows crossed out.
- Colours: `--sale` / `--onSale` in `src/app/globals.css` (light and dark).

## Card price

The product card on the home page uses `cardPrice(p)` in `src/lib/content.ts`:

1. The product `price` when set.
2. Otherwise the lowest to highest size price, e.g. sizes `120` and `150` (or `120-150`) → "EGP 120.00 - 150.00"; one distinct price → "EGP 120.00".
3. Otherwise empty → "Price on request".

## WhatsApp message

The order message includes the price text shown on the product page (see [product-page.md](product-page.md)).

## Discount on everything

**Site settings → Discount on everything (%)** in the dashboard. `applyDiscount()` in `src/lib/content.ts`, applied in `src/lib/store.ts` when the public pages read the content: each price (and size price, both ends of a range) is cut and rounded to a whole number, the normal price is shown crossed out with the Sale badge, and the WhatsApp message uses the discounted price. A product that already has its own sale (on the product or any size) is left as it is. Stored prices never change, so emptying the box restores them.

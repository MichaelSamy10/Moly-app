# Home page catalog

`src/app/page.tsx` renders `Catalog` (`src/components/Catalog.tsx`, a client component) with the products from `getProducts()` and categories from `getCategories()`.

## What it shows

- **Title:** the "Home title image" from site settings (`catalogTitleImage` in `content/site.json`, required in the CMS). While it loads, a pulsing skeleton shows; if it is missing or fails, the first word of the site name shows instead.
- **Product count** ("9 products") in its own row directly above the products, counting the products currently shown.
- **Sort button** next to the count: one pill that switches between **Newest first** (the default, the order described in [products.md](products.md)) and **Oldest first** (by `dateAdded` from old to new; products with the same date keep their Pages CMS order). Works with search and the category buttons. Not saved: every visit starts at Newest first. Labels: `newest`/`oldest` in `src/lib/i18n.ts`.
- **Search box:** matches the English name, the Arabic name and the category names, ignoring case.
- **Category buttons:** "All" first, then one per category in the order from [categories.md](categories.md). One category is selected at a time.
- **Product grid:** one card per product, in the order from [products.md](products.md).
  - **Phones** (narrower than 640px): **two products per row** by default. Two buttons at the right of the product count row (a square and a 2×2 grid icon) switch between one and two per row. The choice is saved in the browser (`localStorage` key `moly-cols`, `1` or `2`), so it stays when the visitor comes back. In two columns the card text is a little smaller. Button labels: `oneCol`/`twoCols` in `src/lib/i18n.ts`.
  - **Tablets and computers:** as many cards per row as fit (each at least 220px wide). The buttons are hidden.
- **No matches:** a "No products match your search" box with a "Clear filters" button that resets the search and category.
- **No products at all:** a "Coming soon" message instead of the page.

A "Clear all" button exists but is commented out in `Catalog.tsx`. Unused translation keys for price filters and sorting (`sortName`, `sortAsc`, `anyPrice`, …) remain in `src/lib/i18n.ts` from an earlier version; there is no price filter or sort on the page.

## Product card

Each card links to `/products/<slug>` and shows:

- The card image (`image`), cropped to 4:5, zooming slightly on hover. `ProductImage.tsx` shows a skeleton while it loads and a striped placeholder labelled "product shot" when there is no image or it fails.
- A "New" badge when the product's `new` switch is on.
- The category name (`categoryLabel()`).
- The name in the current language (Arabic falls back to English when empty).
- The price from `cardPrice()` (see [prices.md](prices.md)).

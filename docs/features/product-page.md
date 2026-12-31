# Product page

`src/app/products/[slug]/page.tsx` builds one static page per published product (`generateStaticParams()` from `getProducts()`) and renders `ProductDetail` (`src/components/ProductDetail.tsx`). An unknown or unpublished slug shows the 404 page (`NotFoundView.tsx`). The page title is just the product's name (no shop name after it, so Google Analytics lists product pages by name; see [analytics.md](analytics.md)); link previews use "<name> · <site name>", the description and the card image.

## What it shows

- **Back link** to all products. When the product was opened from a card on the home page, it goes back like the phone's back button (`router.back()`), and the home page itself puts back the same scroll place, category, search and newest/oldest order, saved in `sessionStorage` when the card was tapped (`src/lib/return-place.ts`). This also works when Android Chrome reloads the tab (for example after the visitor comes back from WhatsApp). Opened any other way (a shared link, a new tab), it simply opens the home page at the top.
- **Photo carousel** (`ProductGallery.tsx`): the product's `images`, or its card `image` when it has none. Swipe on touch screens, use the arrows (the carousel has a start and an end: the back arrow is disabled on the first photo and the next arrow on the last, faded), or tap a thumbnail in the row of small photos underneath. The current thumbnail is outlined (the row has padding around it so the outline is never cut off) and dimmed ones are the others; the row scrolls sideways when there are many photos and keeps the current one in the middle. With one photo there are no arrows or thumbnails. Works right to left in Arabic. The photos don't change with the picked size or scent. (The row of thumbnails replaced a row of dots, which got too long for products with 10+ photos.)
- **Category name, product name, price.** The price is the picked size's price, or the product price (see [prices.md](prices.md)).
- **Sizes** (`sizes`): buttons, one picked at a time (the first by default). Hidden when the product has no sizes.
- **Scents** (`scents`): buttons in groups, by each scent's **For** choice in the dashboard (`gender`): "For women" first, then "For men", then a plain "Scent" group for any scent with no choice. Each group keeps the saved order, and a group with no scents is hidden. The customer can pick several scents, across groups, and at least one stays picked (the first one shown, by default). Headings: `scentWomen`, `scentMen`, `scent` in `src/lib/i18n.ts`. Hidden when the product has no scents.
- **Description** in the current language, keeping line breaks.
- **Order button** (WhatsApp icon, "Order now").
- **Scent notes** box, only when `notes`/`notesAr` is filled in.

## Sold out

Each size and scent has a `soldOut` switch in the dashboard. A sold-out option still shows and can be tapped, faded with a diagonal line across it. When the picked size or any picked scent is sold out, a "Sold out" badge appears next to the price and the order button is disabled.

## Order button

- If the product has a **Custom order link** (`orderUrl`), the button opens it.
- Otherwise it opens WhatsApp (`https://wa.me/<whatsappNumber>`) with a message built by `orderMsg` in `src/lib/i18n.ts`, in the site's current language. One detail per line, with WhatsApp bold (`*...*`) for the product name; a line is left out when that detail is empty (no sizes, no scents in that group, no category). Example:

  ```
  Hello Moly 👋
  I'd like to order:

  🛍️ *Perfume*
  🏷️ Category: Perfumes
  📏 Size: 50 ml
  🌸 Women's scents: Khamrah, Libre
  🌿 Men's scents: Sauvage
  💰 Price: EGP 260.00

  🔗 https://moly-app.vercel.app/products/perfume

  Thank you! 💜
  ```

  The greeting is always "Hello Moly" ("مرحباً Moly" in Arabic), written in `orderMsg`. Picked scents are listed by their group (women, men, then "Scent" for any with no group).
- The link uses `siteUrl` from site settings, or the current address when that is empty.
- The WhatsApp number comes from `whatsappNumber` (digits only, with country code).

## Opening a product again

Cache Components keeps a left page in memory. `ProductDetail` resets itself when hidden (a `useLayoutEffect` cleanup): the first photo (the gallery is remounted), first size and first scent. The home page keeps its place (see `src/lib/return-place.ts`).

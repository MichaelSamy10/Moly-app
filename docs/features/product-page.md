# Product page

`src/app/products/[slug]/page.tsx` builds one static page per published product (`generateStaticParams()` from `getProducts()`) and renders `ProductDetail` (`src/components/ProductDetail.tsx`). An unknown or unpublished slug shows the 404 page (`NotFoundView.tsx`). The page title and share image come from the product's name, description and card image.

## What it shows

- **Back link** to all products.
- **Photo carousel** (`ProductGallery.tsx`): the product's `images`, or its card `image` when it has none. Swipe on touch screens, use the arrows (the carousel has a start and an end: the back arrow is disabled on the first photo and the next arrow on the last, faded), or tap a thumbnail in the row of small photos underneath. The current thumbnail is outlined and dimmed ones are the others; the row scrolls sideways when there are many photos and keeps the current one in the middle. With one photo there are no arrows or thumbnails. Works right to left in Arabic. The photos don't change with the picked size or scent. (The row of thumbnails replaced a row of dots, which got too long for products with 10+ photos.)
- **Category name, product name, price.** The price is the picked size's price, or the product price (see [prices.md](prices.md)).
- **Sizes** (`sizes`): buttons, one picked at a time (the first by default). Hidden when the product has no sizes.
- **Scents** (`scents`): buttons; the customer can pick several, and at least one stays picked (the first by default). Hidden when the product has no scents.
- **Description** in the current language, keeping line breaks.
- **Order button** (WhatsApp icon, "Order now").
- **Scent notes** box, only when `notes`/`notesAr` is filled in.

## Sold out

Each size and scent has a `soldOut` switch in the CMS. A sold-out option still shows and can be tapped, faded with a diagonal line across it. When the picked size or any picked scent is sold out, a "Sold out" badge appears next to the price and the order button is disabled.

## Order button

- If the product has a **Custom order link** (`orderUrl`), the button opens it.
- Otherwise it opens WhatsApp (`https://wa.me/<whatsappNumber>`) with a message built by `orderMsg` in `src/lib/i18n.ts`: the product name, the picked size, the picked scents, the price text, and the product's link. Example: `Hello, I'd like to order: Body oil (50 ml, Vanilla, EGP 150.00)` followed by the URL on a new line. The message is in the site's current language.
- The link uses `siteUrl` from site settings, or the current address when that is empty.
- The WhatsApp number comes from `whatsappNumber` in `content/site.json` (digits only, with country code).

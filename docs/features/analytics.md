# Analytics (Google Analytics 4)

Free visitor statistics: visits, page views (which products are viewed most) and clicks.

## Turning it on or off

The Measurement ID is a CMS field: **Site settings → Google Analytics Measurement ID** (`googleAnalyticsId` in `content/site.json`, looks like `G-AB12CD34EF`). When it is set, `src/app/layout.tsx` adds `<GoogleAnalytics>` from `@next/third-parties/google` to every page. Empty: no Google script on the site at all.

## What is measured

- **Visits and page views:** automatic. Page views after the first one (clicking around inside the site) are counted through GA's "page changes based on browser history events" (Admin → Data streams → Enhanced measurement; on by default).
- **`product_click`:** a product card is tapped on the home page.
- **`order_click`:** the order button on a product page is tapped (WhatsApp or the custom order link).

Both events carry `product_name`: always the product's English name, so English and Arabic visits count as one product. Sent by `track()` in `src/lib/analytics.ts`, which does nothing when Analytics is off.

## Where the owner sees it (analytics.google.com)

- **Visitors:** Reports → Realtime (now), Reports → Engagement → Overview.
- **Most viewed products:** Reports → Engagement → Pages and screens (each product page is listed by its title, which is just the product name; before 14 December 2026 it was "<name> · Moly by Tina", so older rows show that).
- **Most clicked products / most ordered:** Reports → Engagement → Events → `product_click` or `order_click`. To see the clicks per product, register `product_name` once: Admin → Custom definitions → Create custom dimension (name "Product", scope Event, event parameter `product_name`). Data shows from then on, with up to a day's delay in normal reports.

## Vercel Web Analytics

Also on: `<Analytics />` from `@vercel/analytics/next` in `src/app/layout.tsx` (not on `/admin`). Shows visitors, page views, pages, referrers, countries and devices in Vercel → moly-app → **Analytics**. Product and order clicks are only in Google Analytics (Vercel custom events need a paid plan).

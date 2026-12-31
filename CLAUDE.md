@AGENTS.md

# Moly by Tina: project guide

Catalog website for handmade candles, perfumes and giveaways. Customers browse products and order through WhatsApp; there is no cart or payment. Next.js 16 (App Router, Cache Components) with Tailwind CSS 4, in English and Arabic (right to left), light and dark mode. The live site is https://moly-app.vercel.app, deployed by Vercel from `main`.

All content lives in a database and is edited by the owner in the admin dashboard at `/admin`.

## Start here

This file is the entry point. **Before changing a feature, read its file below. After changing it, update that file** (and this table if you add a feature).

| Feature | Read | Main code |
|---|---|---|
| Products: fields, order on the site | [docs/features/products.md](docs/features/products.md) | `src/lib/content.ts`, `src/lib/store.ts` |
| Categories: names, button order, adding one | [docs/features/categories.md](docs/features/categories.md) | `src/components/admin/CategoriesForm.tsx` |
| Prices: format, ranges, optional price, size prices | [docs/features/prices.md](docs/features/prices.md) | `src/lib/format.ts`, `cardPrice()` in `src/lib/content.ts` |
| Home page catalog: search, category buttons, product cards | [docs/features/catalog.md](docs/features/catalog.md) | `src/components/Catalog.tsx` |
| Product page: photos, sizes, scents, sold out, order button | [docs/features/product-page.md](docs/features/product-page.md) | `src/components/ProductDetail.tsx`, `ProductGallery.tsx` |
| Language (English/Arabic) and light/dark mode | [docs/features/language-and-theme.md](docs/features/language-and-theme.md) | `src/lib/i18n.ts`, `src/components/Providers.tsx` |
| Header, footer, logo and social icons | [docs/features/header-footer.md](docs/features/header-footer.md) | `Header.tsx`, `Footer.tsx`, `SocialIcon.tsx` |
| About and Contact pages | [docs/features/about-contact.md](docs/features/about-contact.md) | `src/components/TextPage.tsx` |
| Analytics: visits, product clicks, order clicks (Google Analytics); visits also in Vercel Web Analytics | [docs/features/analytics.md](docs/features/analytics.md) | `src/lib/analytics.ts`, `src/app/layout.tsx` |
| Google search: sitemap, robots.txt, Search Console verification | [docs/features/search-engines.md](docs/features/search-engines.md) | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Database and content | [docs/features/database.md](docs/features/database.md) | `prisma/`, `src/lib/store.ts` |
| Admin dashboard: fingerprint sign-in, invites, editing content | [docs/features/admin.md](docs/features/admin.md) | `src/app/admin/`, `src/components/admin/` |
| Security headers and account safety | [docs/features/security.md](docs/features/security.md) | `next.config.ts` |

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # eslint
npm run build    # must pass before pushing
```

`npx tsc --noEmit` alone reports `LayoutProps`/`PageProps` as missing: Next.js generates those types during `next dev` or `next build`. Use `npm run build` to type-check.

## Rules

- **Ask the owner before starting any change** (explain what you will do first). **Once a change is done and tested, push it to `main` without asking again** (the owner's choice).
- **Git: work directly on `main`, no branches** (the owner's choice). Fetch `main` before starting and again before pushing, and rebase onto it if it moved. `main` deploys the live site, so run `npm run lint` and `npm run build`, and check the change in a browser where it affects the page, before pushing.
- **Commits:** author them with the owner's name and add no Claude co-author or session lines (the owner does not want "claude" shown on GitHub).
- **Field names must match** in `prisma/schema.prisma`, the types in `src/lib/content.ts` and the dashboard forms in `src/components/admin/`.
- Read content through `getContent()` in `src/lib/store.ts`; `normalize()` in `src/lib/content.ts` fills in defaults.
- **The site and the dashboard list products newest first** (date added). If you change sorting in one place, change the other. See [products.md](docs/features/products.md).
- **Text on buttons and labels** lives in `src/lib/i18n.ts` (English and Arabic), not in the dashboard. Add both languages.
- **Images** uploaded in the dashboard go to Vercel Blob; older ones are in `public/uploads/` (`/uploads/...`).
- **The owner is not a developer.** Explain changes in plain words and say what they will see in the dashboard and on the site.

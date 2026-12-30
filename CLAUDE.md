@AGENTS.md

# Moly by Tina: project guide

Catalog website for handmade candles, perfumes and giveaways. Customers browse products and order through WhatsApp; there is no cart or payment. Next.js 16 (App Router, Cache Components) with Tailwind CSS 4, in English and Arabic (right to left), light and dark mode. The live site is https://moly-app.vercel.app, deployed by Vercel from `main`.

All content is JSON in `content/`, edited by the owner in Pages CMS (https://app.pagescms.org). The CMS form is defined in `.pages.yml`. Every CMS save is a commit on `main`.

## Start here

This file is the entry point. **Before changing a feature, read its file below. After changing it, update that file** (and this table if you add a feature).

| Feature | Read | Main code |
|---|---|---|
| Products: where they are stored, fields, order on the site | [docs/features/products.md](docs/features/products.md) | `src/lib/products-server.ts`, `src/lib/content.ts` |
| Categories: folders, names, button order, adding a category | [docs/features/categories.md](docs/features/categories.md) | `src/lib/categories-server.ts` |
| Prices: format, ranges, optional price, size prices | [docs/features/prices.md](docs/features/prices.md) | `src/lib/format.ts`, `cardPrice()` in `src/lib/content.ts` |
| Home page catalog: search, category buttons, product cards | [docs/features/catalog.md](docs/features/catalog.md) | `src/components/Catalog.tsx` |
| Product page: photos, sizes, scents, sold out, order button | [docs/features/product-page.md](docs/features/product-page.md) | `src/components/ProductDetail.tsx`, `ProductGallery.tsx` |
| Language (English/Arabic) and light/dark mode | [docs/features/language-and-theme.md](docs/features/language-and-theme.md) | `src/lib/i18n.ts`, `src/components/Providers.tsx` |
| Header, footer, logo and social icons | [docs/features/header-footer.md](docs/features/header-footer.md) | `Header.tsx`, `Footer.tsx`, `SocialIcon.tsx` |
| About and Contact pages | [docs/features/about-contact.md](docs/features/about-contact.md) | `src/components/TextPage.tsx` |
| Analytics: visits, product clicks, order clicks (Google Analytics) | [docs/features/analytics.md](docs/features/analytics.md) | `src/lib/analytics.ts`, `src/app/layout.tsx` |
| Google search: sitemap, robots.txt, Search Console verification | [docs/features/search-engines.md](docs/features/search-engines.md) | `src/app/sitemap.ts`, `src/app/robots.ts` |
| Database (being built for the admin dashboard) | [docs/features/database.md](docs/features/database.md) | `prisma/`, `scripts/` |
| Admin dashboard: fingerprint sign-in, invites (content editing not built yet) | [docs/features/admin.md](docs/features/admin.md) | `src/app/admin/`, `src/lib/admin/` |
| Security headers and account safety | [docs/features/security.md](docs/features/security.md) | `next.config.ts` |
| Pages CMS setup and rules | [docs/features/pages-cms.md](docs/features/pages-cms.md) | `.pages.yml` |
| Every CMS field, one by one | [docs/CMS-FIELDS.md](docs/CMS-FIELDS.md) | |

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
- **Git: work directly on `main`, no branches** (the owner's choice). The owner edits content in Pages CMS all the time, so fetch `main` before starting and again before pushing, and rebase onto it if it moved. `main` deploys the live site, so run `npm run lint` and `npm run build`, and check the change in a browser where it affects the page, before pushing. Old `claude/*` branches on GitHub are left over from before; this session's GitHub access cannot delete remote branches, so the owner deletes them at https://github.com/MichaelSamy10/moly-app/branches.
- **CMS field names must match** in `.pages.yml`, the JSON in `content/`, and the TypeScript types in `src/lib/content.ts`. See [docs/CMS-FIELDS.md](docs/CMS-FIELDS.md) for adding a field.
- **Quote `.pages.yml` labels** that contain commas or colons, and check the file still parses as YAML after editing.
- **The CMS drops empty fields when it saves.** Code reading content must accept missing values; `normalize()` in `src/lib/content.ts` fills in defaults.
- **Product folders are category slugs.** `content/products/<slug>/` must match a category's `slug`. See [categories.md](docs/features/categories.md).
- **The site lists products in the same order as Pages CMS.** If you change sorting in one place, change the other. See [products.md](docs/features/products.md).
- **Text on buttons and labels** lives in `src/lib/i18n.ts` (English and Arabic), not in the CMS. Add both languages.
- **Images** uploaded in the CMS go to `public/uploads/` and are referenced as `/uploads/...`.
- **The owner is not a developer.** Explain changes in plain words and say what they will see in the CMS and on the site.
- `docs/Moly-Admin-Guide.pdf` is an older guide for the owner. It predates the product folders and may be out of date.

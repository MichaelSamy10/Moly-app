# Moly by Tina — candles & perfumes catalog

Catalog website for handmade candles, perfumes and giveaways: customers browse products and order on WhatsApp.
Next.js 16 (App Router) + Tailwind CSS. English / Arabic (right to left), light / dark mode.
Live site: https://moly-app.vercel.app

All content is plain JSON in `content/`, edited in Pages CMS:

| File | What it controls |
|---|---|
| `content/products/<category>/` | Products, one file each, in a folder per category (e.g. `perfumes/body-oil.json`): names, prices, sizes, scents, descriptions, photos, order link, published on/off |
| `content/categories/` | Category names (English and Arabic), one file per category |
| `content/category-order.json` | Order of the category buttons on the home page |
| `content/site.json` | Site name, logo, home title image, website address, currency, WhatsApp number, footer social icons |
| `content/about.json` | About page title and text |
| `content/contact.json` | Contact page buttons |
| `public/uploads/` | Images uploaded in the CMS |
| `.pages.yml` | Tells Pages CMS which forms to show |

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

## Edit with the CMS

1. Go to https://app.pagescms.org, sign in with GitHub and open this repo.
2. Edit **Products** (one folder per category), **Categories**, **Category order**, **Site settings and links**, **About page** or **Contact page**, then Save. Each save is a commit on `main`.
3. Vercel rebuilds automatically and the site updates in about a minute.

To add a category, click **New folder** in **Products** and name it with the category slug (lowercase, dashes), e.g. `skin-care`. See [docs/features/categories.md](docs/features/categories.md).

## Notes

- Order button: opens the product's *Custom order link* if set, otherwise WhatsApp using `whatsappNumber` in `content/site.json`.
- `siteUrl` in `content/site.json` is used in order messages and sharing links.
- Next.js 16 with Cache Components: see `AGENTS.md` before changing routing or caching.

## Documentation

- [CLAUDE.md](CLAUDE.md): project guide and rules, with links to one document per feature in [docs/features/](docs/features/).
- [docs/CMS-FIELDS.md](docs/CMS-FIELDS.md): what each Pages CMS field does and where to change it in code.

# Moly by Tina — candles & perfumes catalog

Next.js (App Router) + Tailwind CSS. English / Arabic (RTL), light / dark mode.
All content and links are plain JSON files, so a CMS can edit them:

| File | What it controls |
|---|---|
| `content/products/<category>/` | Products, one file each, in a folder per category (e.g. `perfumes/body-oil.json`): names, prices, sizes, descriptions, images, order link, published on/off |
| `content/site.json` | Site name, logo, currency, WhatsApp number, About / Contact text, **all social links** |
| `public/uploads/` | Uploaded images (put your logo here as `moly-logo.png`) |
| `.pages.yml` | Tells the CMS (Pages CMS) which forms to show |

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Edit with the CMS (free)

1. Push this repo to GitHub.
2. Go to https://app.pagescms.org and sign in with GitHub, then open this repo.
3. Edit **Products** and **Site settings & links**, then Save. Each save is a commit.
4. Your host (Vercel / Netlify) rebuilds automatically and the site updates in about a minute.

## Notes

- Order button: uses the product's *Custom order link* if set, otherwise opens WhatsApp using `whatsappNumber` in `site.json`.
- Set `siteUrl` in `site.json` once you have a domain (used in order messages and sharing metadata).
- Next.js 16 with Cache Components: see `AGENTS.md` before changing routing or caching.

## Field reference

What each Pages CMS field does and where to change it in code: see [docs/CMS-FIELDS.md](docs/CMS-FIELDS.md).

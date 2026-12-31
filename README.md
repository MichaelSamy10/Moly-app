# Moly by Tina — candles & perfumes catalog

Catalog website for handmade candles, perfumes and giveaways: customers browse products and order on WhatsApp.
Next.js 16 (App Router) + Tailwind CSS. English / Arabic (right to left), light / dark mode.
Live site: https://moly-app.vercel.app

Content is edited in the admin dashboard at `/admin` and stored in a database (see [docs/features/database.md](docs/features/database.md)). Photos uploaded there go to Vercel Blob; older ones are in `public/uploads/`.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

## Edit content

Open `/admin` on the website and sign in with your fingerprint.

## Notes

- Order button: opens the product's *Custom order link* if set, otherwise WhatsApp using the WhatsApp number in site settings.
- The website address in site settings is used in order messages and sharing links.
- Next.js 16 with Cache Components: see `AGENTS.md` before changing routing or caching.

## Documentation

- [CLAUDE.md](CLAUDE.md): project guide and rules, with links to one document per feature in [docs/features/](docs/features/).

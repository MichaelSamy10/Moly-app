# Search engines (Google)

- **`/sitemap.xml`** (`src/app/sitemap.ts`): home, About, Contact and every published product, built with each site update. Uses `siteUrl` from site settings.
- **`/robots.txt`** (`src/app/robots.ts`): every page may be read, and it points to the sitemap.
- **Google Search Console verification:** **Site settings → Google Search Console verification code** (`googleVerification`). When set, `src/app/layout.tsx` adds `<meta name="google-site-verification" content="...">` to every page. Paste only the code inside `content="..."`, not the whole tag.

Owner steps: search.google.com/search-console → Add property → URL prefix `https://moly-app.vercel.app` → HTML tag → paste the code in the and save → wait a minute, then Verify → Sitemaps → submit `sitemap.xml`.

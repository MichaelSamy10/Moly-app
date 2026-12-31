# Database and content

The site's content lives in the database and is edited in the admin dashboard at `/admin`.

## Parts

- Prisma Postgres (Vercel Storage, free plan). Variable used: `DATABASE_URL`.
- Vercel Blob store `moly-photos` (public): photos uploaded in the dashboard. Photos uploaded earlier stay in `public/uploads/`.
- `prisma/schema.prisma`: tables `Product`, `Category`, `Setting` (`site`, `about`). Fields match `src/lib/content.ts`; change both together and add a migration (`npx prisma migrate dev --name <what>` with `DATABASE_URL` set to a local database).
- `src/lib/store.ts` `getContent()`: what the public pages read. Cached; every dashboard save calls `updateTag("content")`, so changes show at once.
- `scripts/db-build.mjs`, run by `npm run build`, on **production** builds only: applies migrations. A database error stops the build and the old version stays live.
- The database holds the only copy of the content. Without `DATABASE_URL` the site is empty; for local work use a local Postgres and add data in `/admin`.

## Not in the dashboard

The About page title, the Contact page buttons and the footer icons are written in `src/lib/static-content.ts`. To change them, edit that file.

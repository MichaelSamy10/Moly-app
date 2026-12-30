# Database and content

The site's content lives in the database and is edited in the admin dashboard at `/admin`. It replaced Pages CMS.

## Parts

- Prisma Postgres (Vercel Storage, free plan). Variable used: `DATABASE_URL`.
- Vercel Blob store `moly-photos` (public): photos uploaded in the dashboard. Photos uploaded earlier stay in `public/uploads/`.
- `prisma/schema.prisma`: tables `Product`, `Category`, `Setting` (`site`, `about`). Fields match `src/lib/content.ts`; change both together and add a migration (`npx prisma migrate dev --name <what>` with `DATABASE_URL` set to a local database).
- `src/lib/store.ts` `getContent()`: what the public pages read. Cached; every dashboard save calls `updateTag("content")`, so changes show at once.
- `scripts/db-build.mjs`, run by `npm run build`, on **production** builds only: applies migrations, then `scripts/import-content.ts`, which moved the files in `content/` into the database **once** (it writes an `imported` setting and does nothing afterwards). A database error stops the build and the old version stays live.

## The `content/` folder

No longer read by the live site. It is the old copy from Pages CMS, and it is still what local development shows when `DATABASE_URL` is not set.

## Not in the dashboard

The About page title, the Contact page buttons and the footer icons are written in `src/lib/static-content.ts`. To change them, edit that file.

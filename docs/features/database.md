# Database (being built for the admin dashboard)

The owner is moving from Pages CMS to an admin dashboard at `/admin`. Plan, in order:

1. Database and photo storage, content copied in. **Database done**; photo storage (Vercel Blob) not connected yet.
2. Passkey (fingerprint) login and admin invites. **Done**: see [admin.md](admin.md).
3. Dashboard pages: products, then categories and scents, then About, Contact and site settings.
4. Switch the site to read the database, then retire Pages CMS.

**Until step 4 the site still reads `content/` and Pages CMS is where content is edited.** The database is only a copy.

## Parts

- Prisma Postgres (Vercel Storage, free plan), connected to Production and Preview. Variable used: `DATABASE_URL`.
- `prisma/schema.prisma`: tables `Product`, `Category`, `Setting` (`site`, `about`, `contact`). Fields match `src/lib/content.ts`; change both together and add a migration (`npx prisma migrate dev --name <what>` with `DATABASE_URL` set to a local database).
- The client is generated into `src/generated/prisma` (not committed) by `prisma generate`.
- `scripts/db-build.mjs`, run by `npm run build`: on a **production** build only, applies migrations and runs `scripts/sync-content.ts`, which **replaces** the database content with the content files. A database error only prints "database: NOT updated" and the build goes on.

**At step 4, remove the sync from the build first**, or it would overwrite the dashboard's edits.

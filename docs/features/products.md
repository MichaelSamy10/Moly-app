# Products

Stored in the `Product` table, added and edited in the dashboard at `/admin/products`. Fields: `prisma/schema.prisma` and the `Product` type in `src/lib/content.ts`.

- **Category:** one per product, or none (then it shows only under "All").
- **Address (slug):** made from the English name when the product is added; it never changes, so shared links keep working.
- **Order on the site:** newest "date added" first; products added on the same day with the latest added first. The dashboard lists them the same way.
- **Published:** unticked products are hidden from the site.
- Public pages read products through `getContent()` in `src/lib/store.ts`.

**Add a product field:** add it to the schema (with a migration), the type and `normalize()` in `src/lib/content.ts`, `saveProduct` in `src/app/admin/content-actions.ts` and `src/components/admin/ProductForm.tsx`.

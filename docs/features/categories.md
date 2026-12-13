# Categories

A category is a button on the home page that filters products. It has a **slug** (lowercase with dashes, e.g. `skin-care`), an English name and an Arabic name.

## Where categories come from

`getCategories()` in `src/lib/categories-server.ts` combines two sources:

1. **Category files** in `content/categories/*.json` (the **Categories** collection in Pages CMS), each with `slug`, `label` (English) and `labelAr` (Arabic). The file name doesn't matter; the `slug` inside does. Example: `content/categories/2026-12-11-skin-care.json` currently holds the `perfumes` category.
2. **Product folders** (`content/products/<slug>/`) that have no category file. These get a category automatically, named from the folder: `skin-care` becomes "Skin care", with no Arabic name (the English one shows in Arabic too).

So a new product folder is enough for a category button to appear. A category file only adds proper English/Arabic names.

**The folder name must equal the category file's `slug`.** If they differ (`skin-care` vs `skincare`, or a folder named after the label "Skin Care"), the site shows two buttons. Folder names are lowercased, so capital letters are forgiven; spaces and spelling are not.

A category with no products still shows its button; the list is then empty.

## Button order

Set on the **Category order** page in Pages CMS: `content/category-order.json`, a list of slugs the owner drags into order. Categories missing from that list go last, sorted by name. The order lives in a separate file because Pages CMS can't drag-reorder files in a folder.

## Adding a category (owner's steps)

1. In **Products**, click **New folder** and type the slug, e.g. `skin-care`.
2. Add products inside the folder.
3. Optional: on **Categories**, add the category with the same slug and its English and Arabic names.
4. Optional: drag it into place on **Category order**.

No code or `.pages.yml` change is needed.

## Where a category name shows

- Category buttons on the home page (`Catalog.tsx`).
- Above the product name on cards and on the product page: `categoryLabel()` in `src/lib/content.ts`, which falls back to the slug when the category is unknown.
- Search on the home page also matches category names.

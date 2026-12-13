# Products

## Where products are stored

Each product is one JSON file, and each category is a folder named after the category slug:

```
content/products/
  perfumes/body-oil.json
  giveaways/backtoschool.json
  candles/.gitkeep          (empty folder: Pages CMS keeps it with a .gitkeep file)
```

In Pages CMS this is the **Products** collection (`.pages.yml`, `type: collection`, `path: content/products`). Editors open a category folder and create products inside it. New files are named from the product's slug (`filename: "{fields.slug}.json"`).

A product's category is the **first folder** under `content/products/`. There is no category field. A file saved directly in `content/products/` (outside any folder) has no category and shows only under "All".

History: products used to be one list in `content/products.json` with a `categories` picker, then one list file per category (`content/products/<category>.json`). Both layouts are gone; `normalize()` no longer reads the old `categories`/`category` fields.

## How the site reads them

`src/lib/products-server.ts` (server only, runs at build time):

- `getProducts()` reads every `.json` file under `content/products/` (subfolders included), skips products with `published: false` or no `slug`, and sorts them.
- `getProduct(slug)` finds one product for its page.
- `productFolders()` lists the category folders; `categories-server.ts` uses it.

`normalize()` in `src/lib/content.ts` turns each file into a `Product`: trims text, fills in defaults for fields the CMS left out, and sets `categories` to `[folder]`.

Client components never import the server files; pages pass products to them as props.

## Order on the site

The site lists products in **the same order as the Products list in Pages CMS**:

1. Newest first by `dateAdded` (the CMS view is set to `default: { sort: dateAdded, order: desc }` in `.pages.yml`).
2. Products with the same date in file-name order (path under `content/products/`), which is the order Pages CMS keeps them in.

Products can't be dragged into order in a Pages CMS folder. To move a product up, give it a later `dateAdded`. If the owner wants manual ordering, add an `order` number field and sort by it in both `.pages.yml` (`view.default.sort`) and `getProducts()`.

**Keep the two in step:** changing the sort in `getProducts()` without changing `.pages.yml` (or the reverse) makes the site and CMS disagree, which the owner has reported before.

## Fields

`published`, `new`, `dateAdded`, `name`, `nameAr`, `slug`, `price`, `sizes`, `images`, `scents`, `description`, `descriptionAr`, `notes`, `notesAr`, `image`, `orderUrl`. Required in the CMS: `name` and `slug`. What each one does: [docs/CMS-FIELDS.md](../CMS-FIELDS.md).

- `slug` is the URL: `/products/<slug>`. Changing it breaks old links.
- `published: false` hides the product everywhere, including its URL (the page 404s).
- Prices: see [prices.md](prices.md).

## Common tasks

- **Move a product to another category:** move its file to the other folder (`git mv content/products/perfumes/x.json content/products/candles/x.json`). Pages CMS can't move files between folders; in the CMS the owner re-creates the product and deletes the old one.
- **Add a product field:** see "Adding a new field" in [docs/CMS-FIELDS.md](../CMS-FIELDS.md). The field goes under the `products` collection's `fields` in `.pages.yml`.

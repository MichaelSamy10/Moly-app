# Pages CMS fields: what each one does and where to change it

Editors change these in Pages CMS. The settings live in `.pages.yml`, and the values are saved to the JSON files in `content/`.

This is the field-by-field reference. For how each feature works as a whole, see the feature docs listed in [CLAUDE.md](../CLAUDE.md) (`docs/features/`).

**Rule:** a field's name must match in three places: `.pages.yml` (the form), the JSON file (the saved value), and `src/lib/content.ts` (the code type). Labels are free text and can be changed in `.pages.yml` only.

---

## Products (`content/products/<category>/<product>.json`)

Each product is one file, and each category is a folder named after the category slug: `content/products/perfumes/body-oil.json`. In Pages CMS, open **Products** to see the category folders; open a folder to see its products. A product belongs to the category of the folder it is saved in; there is no category field to pick.

**Adding a new category:** in **Products**, click **New folder** and type the category slug in lowercase with dashes (e.g. `skin-care`), then add products inside it. The site gets a button for it automatically, named after the folder ("Skin care"). To give it a proper English and Arabic name, add it on the **Categories** page with the same slug, and drag it into place on **Category order**. Pages CMS keeps an empty folder by saving a `.gitkeep` file in it.

To move a product to another category: Pages CMS can't move a file between folders, so create the product again in the other folder and delete the old one, or move the file on GitHub (for example rename `content/products/perfumes/body-oil.json` to `content/products/candles/body-oil.json`).

The site shows products in the same order as the Products list in Pages CMS: newest first by `dateAdded`, and products with the same date in file-name order. To move a product higher, give it a later `dateAdded`. Create a new product inside its category folder: a product saved outside any folder only shows under "All".

| Field | What it does on the site | Change it in code |
|---|---|---|
| `published` | Off hides the product everywhere, including its URL. | `getProducts()` in `src/lib/products-server.ts` |
| `dateAdded` | Date the product was added. New products start with today. Not shown on the site; the home page lists the newest first. | `getProducts()` in `src/lib/products-server.ts` |
| `new` | On shows a small "New" badge on the product card. New products start with it on; turn it off when the product is no longer new. | `Catalog.tsx` (badge text: `newBadge` in `src/lib/i18n.ts`) |
| `name` | English name on cards and the product page. | Shown in `Catalog.tsx` and `ProductDetail.tsx` |
| `nameAr` | Arabic name, shown when the site is in Arabic. | Same as `name` |
| `slug` | Part of the product URL: `/products/<slug>`. Use lowercase letters and dashes only. | Used as the page key in `src/app/products/[slug]/page.tsx` |
| `price` | Optional. Shown on cards and the product page, with the currency from site settings. A number, or a range with a dash such as `120-150` (shown as "EGP 120.00 - 150.00"). When empty, the card shows the lowest to highest size price, and "Price on request" when no size has a price either. | `formatPrice()` in `src/lib/format.ts` |
| `priceBefore` | Optional "Price before sale". When filled and higher than the price, a "Sale" badge shows on the card and product page and this price is shown crossed out. Each size has its own `priceBefore` too. See [features/prices.md](features/prices.md). | `salePrice()` in `src/lib/content.ts` |
| `sizes` | Size buttons on the product page. Each size has an English and Arabic label, a `price` (shown on the product page and in the WhatsApp message when that size is picked; empty uses the product `price`). Each size has a `soldOut` switch: when the customer picks that size, a "Sold out" badge shows and the order button is disabled. | `ProductDetail.tsx` |
| `scents` | Scent buttons on the product page (English and Arabic label each). The customer picks one or more (the first is picked by default); the picked scents are added to the WhatsApp order message. Leave empty to hide the buttons. Each scent has a **For** choice (`gender`: `women` or `men`) that puts it under "For women" or "For men" on the product page; a scent with no choice shows under a plain "Scent" heading after them. Each scent also has a `soldOut` switch: when the customer picks that scent, a "Sold out" badge shows and the order button is disabled. | `ProductDetail.tsx` |
| `description` | English description on the product page. | `ProductDetail.tsx` |
| `descriptionAr` | Arabic description. | `ProductDetail.tsx` |
| `notes` | Scent notes, English. Shown in a box only when filled in. | `ProductDetail.tsx` |
| `notesAr` | Scent notes, Arabic. | `ProductDetail.tsx` |
| `image` | Card image of the product. Shown on the home page, and on the product page when the product has no `images`. | `ProductImage.tsx`, `ProductDetail.tsx` |

The product's `images` field holds its photos (add as many as you like). The product page shows them as a carousel, starting with the first; customers swipe or use the arrows and dots. The photos stay the same whichever size or scent is picked. A product without photos shows its card `image`. The carousel is `src/components/ProductGallery.tsx`.
| `orderUrl` | Custom link for the Order button. If empty, the button opens WhatsApp. | `ProductDetail.tsx` |

## Categories (`content/categories/*.json`)

Each category is one file, and each file is one category button on the catalog page. A product folder without a file here still gets a button, named after the folder.

The order of the buttons is set on the **Category order** page (`content/category-order.json`): drag the categories into the order you want and save. When you add a new category, also add it there; until you do, it shows after the others, sorted by name. The order is kept separately because Pages CMS can't drag-reorder files in a folder.

| Field | What it does | Change it in code |
|---|---|---|
| `slug` | The stored ID. Products use it in their `categories` field. Keep it lowercase with no spaces. | `src/lib/categories-server.ts` |
| `label` | English name, shown on the category button and on product cards. | `categoryLabel()` in `src/lib/content.ts` |
| `labelAr` | Arabic name. | Same |

The `categories` reference field in Products reads the files in this collection, so changing a slug or name updates the dropdown and the button. A product keeps the old slug until someone updates it.

## Site settings (`content/site.json`)

One file with the settings for the whole site.

| Field | What it does | Change it in code |
|---|---|---|
| `siteName` | Name in the header, footer and page titles. | `src/app/layout.tsx`, `Header.tsx` |
| `logo` | Logo in the header. If it's missing, the site name shows as text. | `Header.tsx` |
| `siteUrl` | Your live address, used in WhatsApp messages and social previews. | `src/app/layout.tsx`, `ProductDetail.tsx` |
| `currency` | Symbol or code before every price, such as `$` or `EGP`. | `src/lib/format.ts` |
| `whatsappNumber` | Number for the Order button. Use digits with the country code and no leading 0, such as `201234567890`. | `ProductDetail.tsx` |
| `googleVerification` | Google Search Console verification code (only the part inside `content="..."` of the HTML tag). See [features/search-engines.md](features/search-engines.md). | `layout.tsx` |
| `googleAnalyticsId` | Google Analytics Measurement ID (`G-...`). Turns on visitor statistics and product/order click counts; leave empty for none. See [features/analytics.md](features/analytics.md). | `layout.tsx`, `src/lib/analytics.ts` |
| `catalogTitleImage` | Required. The image shown as the home page heading (the heading is image-only). | `src/app/page.tsx`, `Catalog.tsx` |
| `socials` | Footer icons, a list. Each one links to your profile. Fields: `platform`, `handle`, `handleAr`, `url`. | `src/components/Footer.tsx`, `SocialIcon.tsx` (icons and colours) |

## About page (`content/about.json`)

One file with the About page. Its own entry in Pages CMS.

| Field | What it does | Change it in code |
|---|---|---|
| `title` / `titleAr` | Heading of the About page. | `src/app/about/page.tsx` |
| `body` / `bodyAr` | Page text. A blank line starts a new paragraph. | `src/components/TextPage.tsx` |

## Contact page (`content/contact.json`)

One file with the contact buttons. Its own entry in Pages CMS. Each button opens a chat with you in that app. The Contact page heading and intro are fixed text in `src/lib/i18n.ts` (`navContact` and `contactIntro`), not in the CMS.

| Field | What it does | Change it in code |
|---|---|---|
| `socials` | The contact buttons, a list. Fields: `platform`, `handle`, `handleAr`, `messageUrl`. | `src/components/SocialIcon.tsx` (icons and colours) |

### Contact button fields

| Field | What it does |
|---|---|
| `platform` | Picks the icon. Use one of: Facebook, Instagram, TikTok, WhatsApp, YouTube, X, Telegram, Snapchat, Pinterest. Any other name gets a generic link icon. |
| `handle` / `handleAr` | Text shown next to the button. |
| `messageUrl` | The link the button opens. Examples: `https://m.me/<page>` (Facebook), `https://ig.me/m/<username>` (Instagram), `https://wa.me/<country code + number>` (WhatsApp), `https://t.me/<username>` (Telegram). TikTok has no public message link, so use its profile link. |

---

## Adding a new field (example: a "material" field on products)

1. **`.pages.yml`**: add the field under `products` → `fields`:
   ```yaml
   - name: material
     label: "Material (English)"
     type: string
   ```
2. **`content/products/<category>/*.json`**: add `"material": "..."` to the products you want. Pages CMS does this when an editor saves.
3. **`src/lib/content.ts`**: add `material: string;` to the `Product` type, and `material: s(p.material),` to `normalize()`. The normalize step fills in a blank value for products saved without the field.
4. **Component**: show it where you want, for example in `ProductDetail.tsx`: `{p.material && <p>{p.material}</p>}`.

For a bilingual field, add a matching `…Ar` field and use `pick(lang, p.field, p.fieldAr)` from `src/lib/i18n.ts`.

## Rules to avoid breaking the CMS

- **Quote labels that contain commas or colons.** Write `label: "Slug (URL, lowercase)"`, not `label: Slug (URL, lowercase)`. An unquoted comma breaks the whole config. Check with a YAML parser after editing.
- **Keep the field names identical** in `.pages.yml`, the JSON, and the TypeScript type.
- **Don't change a slug** of a product or category without updating the links that use it. The old URL stops working.
- **Text on buttons** (such as "Order now" or "Clear all") is not in the CMS. It's in `src/lib/i18n.ts`.

## Where the docs are

- Pages CMS reference: https://pagescms.org/docs/configuration/
- Reference fields: https://pagescms.org/docs/configuration/fields/reference/
- Collections and files: https://pagescms.org/docs/configuration/content/

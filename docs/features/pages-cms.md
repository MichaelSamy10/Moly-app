# Pages CMS

The owner edits all content in Pages CMS (https://app.pagescms.org, signed in with GitHub). The forms are defined in `.pages.yml` at the repository root. Each save is a commit on `main` ("Update … (via Pages CMS)"), and Vercel redeploys the site in about a minute.

Pages CMS docs: https://pagescms.org/docs/configuration/ (source: https://github.com/pages-cms/pages-cms). The current version (3) supports collection folders (`subfolders`, on by default), the **New folder** button, `view` sorting, `type: group` and reusable `components`.

## What `.pages.yml` defines

| CMS entry | Type | Saves to | Feature doc |
|---|---|---|---|
| Products (one folder per category) | collection | `content/products/<category>/<slug>.json` | [products.md](products.md) |
| Categories | collection | `content/categories/*.json` | [categories.md](categories.md) |
| Category order | file | `content/category-order.json` | [categories.md](categories.md) |
| Site settings and links | file | `content/site.json` | [header-footer.md](header-footer.md), [catalog.md](catalog.md) |
| About page | file | `content/about.json` | [about-contact.md](about-contact.md) |
| Contact page | file | `content/contact.json` | [about-contact.md](about-contact.md) |

Media: uploads go to `public/uploads/` and are saved as `/uploads/...` paths.

## Rules when editing `.pages.yml`

- Field names must match in `.pages.yml`, the JSON files and `src/lib/content.ts`.
- Quote labels that contain commas or colons; an unquoted comma breaks the whole config. Parse the file as YAML after editing (`python3 -c "import yaml; yaml.safe_load(open('.pages.yml'))"`).
- Pages CMS leaves out empty fields when saving, so code must treat every field as possibly missing.
- Changing a collection's `path` or a file's location means moving the existing content too, and making sure the owner isn't editing the old location at the same time.
- After a structural change, ask the owner to reload Pages CMS and confirm the entries appear.

Field-by-field reference: [docs/CMS-FIELDS.md](../CMS-FIELDS.md).

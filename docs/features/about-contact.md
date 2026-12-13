# About and Contact pages

## About (`/about`)

`src/app/about/page.tsx` → `AboutPage` in `src/components/TextPage.tsx`. Content: `content/about.json` (**About page** in Pages CMS): `title`/`titleAr` and `body`/`bodyAr`. A blank line in the body starts a new paragraph.

## Contact us (`/contact`)

`src/app/contact/page.tsx` → `ContactPage` in `src/components/TextPage.tsx`. Content: `content/contact.json` (**Contact page** in Pages CMS), a list of `socials`, each with `platform`/`platformAr`, `handle`/`handleAr` and `messageUrl`. Each becomes a full-width button with the platform icon (see [header-footer.md](header-footer.md)) that opens a chat in a new tab.

The heading ("Contact us") and the intro line come from `src/lib/i18n.ts` (`navContact`, `contactIntro`), not the CMS.

These contact buttons are separate from the footer icons (`content/site.json` → `socials`): footer icons link to profiles, contact buttons open message links. Suggested message links per platform are in [docs/CMS-FIELDS.md](../CMS-FIELDS.md).

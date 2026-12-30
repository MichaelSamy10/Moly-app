# About and Contact pages

## About (`/about`)

`src/app/about/page.tsx` → `AboutPage` in `src/components/TextPage.tsx`. The text (`body`/`bodyAr`) is edited in the admin dashboard (**About page**); a blank line starts a new paragraph. The title is written in code (`aboutTitle` in `src/lib/static-content.ts`).

## Contact us (`/contact`)

`src/app/contact/page.tsx` → `ContactPage` in `src/components/TextPage.tsx`. The buttons are written in code: `contactLinks` in `src/lib/static-content.ts`, each with `platform`/`platformAr`, `handle`/`handleAr` and `messageUrl`. Each becomes a full-width button with the platform icon (see [header-footer.md](header-footer.md)) that opens a chat in a new tab.

The heading ("Contact us") and the intro line come from `src/lib/i18n.ts` (`navContact`, `contactIntro`).

These contact buttons are separate from the footer icons (`footerLinks`): footer icons link to profiles, contact buttons open message links.

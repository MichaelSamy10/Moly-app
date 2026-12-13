# Header and footer

Both are in the root layout (`src/app/layout.tsx`) and show on every page.

## Header (`src/components/Header.tsx`)

- **Logo:** `logo` from site settings (`content/site.json`), linking home. A skeleton shows while it loads; if it is missing or fails, the first word of the site name shows in its place.
- **Menu:** Home, About, Contact us. The current page is underlined (Home stays active on product pages). On small screens the menu collapses behind a ☰ button.
- **Theme and language buttons:** see [language-and-theme.md](language-and-theme.md). The language button shows the flag of the language it switches to (UK or Egypt), loaded from flagcdn.com.
- The header sticks to the top while scrolling.

## Footer (`src/components/Footer.tsx`)

- "© <year> Moly by Tina - All rights reserved". The year is cached for a day (`getCurrentYear()` in `layout.tsx`). The name "Moly by Tina" is written in the code, not taken from site settings.
- **Social icons:** the "Footer icons" list in site settings (`socials` in `content/site.json`), each opening the profile link in a new tab.

## Social icons (`src/components/SocialIcon.tsx`)

The icon and brand color come from the `platform` text: Facebook, Instagram, TikTok, WhatsApp, YouTube, X (or Twitter), Telegram, Snapchat, Pinterest (any case). Any other platform gets a generic link icon. The footer shows icons in brand colors; the Contact page uses the accent color. To support a new platform, add it to `ICONS` and mention it in the CMS labels in `.pages.yml`.

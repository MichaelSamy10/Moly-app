# Language and theme

## English and Arabic

- The flag button in the header switches language. The choice is saved in the browser (`localStorage` key `moly-lang`, value `en` or `ar`).
- Arabic sets `<html lang="ar" dir="rtl">`, so the whole layout flips right to left. A small script in `src/app/layout.tsx` applies the saved language and theme before the page paints, to avoid a flash.
- State lives in `src/components/Providers.tsx`: `useApp()` gives `lang`, `theme`, `t` (the text for the current language), `toggleLang` and `toggleTheme`.
- **Interface text** (buttons, labels, messages) is in `src/lib/i18n.ts`, in `T.en` and `T.ar`. Add every new string to both.
- **Content text** comes in pairs from the dashboard (`name`/`nameAr`, `description`/`descriptionAr`, …). `pick(lang, en, ar)` in `src/lib/i18n.ts` returns the Arabic text in Arabic mode, falling back to English when the Arabic is empty.
- Fonts (`layout.tsx`): Cormorant Garamond and DM Sans for English, Noto Naskh Arabic and Tajawal for Arabic.

The page HTML is prerendered in English; the saved language is applied in the browser.

## Light and dark mode

- The sun/moon button in the header switches theme, saved as `moly-theme` (`light` or `dark`) and applied as `data-theme="dark"` on `<html>`.
- The other saved browser setting is the phone grid (`moly-cols`, see [catalog.md](catalog.md)).
- Colors are CSS variables in `src/app/globals.css` (`bg`, `ink`, `accent`, `surface`, `btn`, …) with a dark set under `:root[data-theme="dark"]`. Use those Tailwind color names, not fixed colors, so both themes work.

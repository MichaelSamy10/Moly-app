# Admin dashboard

`/admin` on the live site. Admins edit products, categories, the About page text and site settings (see [database.md](database.md)). English only, with its own light/dark button (same saved choice as the site), without the site header, footer or analytics, and marked `noindex`.

## Editing content

- Pages: `/admin/products`, `/admin/categories`, `/admin/about`, `/admin/settings`.
- Saving goes through `src/app/admin/content-actions.ts` (**each action checks who is calling**). Links must be http, https, mailto or tel.
- A product's page address (slug) is made from its English name when it is added and never changes, so shared links keep working. Products are listed newest "date added" first.
- `/admin/scents` is the scent list (setting `scents`, `src/lib/scents.ts`), shown as a Women list and a Men list, each with a quick "add" box; every change saves at once. A product form ticks scents from it; each product keeps its own copy with "sold out". Renaming updates the copies, removing takes the scent off products. "Add to products" ticks one scent onto many products. The first list was made from the products by `scripts/import-content.ts`.
- Scent groups ("For women / men") and sizes are part of each product. A category with products cannot be deleted.
- Photos are shrunk in the browser (longest side 1600px) and uploaded to Vercel Blob.

## Sign-in

- **Passkeys** (WebAuthn, `@simplewebauthn`): fingerprint, face or the device's screen lock (`userVerification: required`). The fingerprint never leaves the device; the database holds only the public key. No passwords.
- Passkeys are tied to the address: `VERCEL_PROJECT_PRODUCTION_URL` (override with `ADMIN_ORIGIN`). **Changing the site's domain means every admin must register again.** Sign-in does not work on Vercel preview addresses.
- Session: 7 days, `httpOnly` `SameSite=Strict` cookie; only its hash is stored.

## First admin and getting back in

`/admin/setup` asks for the value of the `ADMIN_SETUP_CODE` environment variable (Vercel → Settings → Environment Variables, 16+ characters) and an email. **Each value works once.** If every admin is locked out, the owner changes the value, redeploys and uses the setup page again.

## Invites

`/admin/admins`: type an email → a link (`/admin/invite#secret`, works once, 48 hours) to copy or send on WhatsApp. No emails are sent. Inviting an existing admin again (lost phone) replaces their old passkey. Admins can remove other admins, not themselves, so one always remains.

## Code

`src/app/admin/actions.ts` (server actions; **each one checks who is calling**), `src/lib/admin/auth.ts` (sessions), `src/components/admin/`, tables `Admin`, `Passkey`, `Session`, `Invite`, `Challenge`, `UsedSetupCode`. Pages read cookies inside `<Suspense>` (Cache Components). `src/components/PublicOnly.tsx` hides the site chrome on `/admin`.

To test locally: a local Postgres in `DATABASE_URL`, `ADMIN_SETUP_CODE`, `ADMIN_ORIGIN=http://localhost:<port>`, and Chrome's virtual authenticator (DevTools → WebAuthn).

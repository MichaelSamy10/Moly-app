# Admin dashboard: sign-in and admins

`/admin` on the live site. So far it has sign-in and admin management; content editing comes next (see [database.md](database.md)). English only, without the site header, footer or analytics, and marked `noindex`.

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

# Security

The site is a catalog: no accounts, passwords, payments or forms. Orders go through WhatsApp links. Editing happens only in the admin dashboard at `/admin`, behind fingerprint sign-in ([admin.md](admin.md)).

## Security headers

Set in `next.config.ts` (`headers()`), on every page:

| Header | What it does |
|---|---|
| `Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'` | No other site can show this site inside a frame; no plugins; page links and forms can't be redirected to other sites. Scripts, styles and images are not restricted, so nothing on the site breaks. |
| `X-Frame-Options: DENY` | Same as `frame-ancestors`, for older browsers. |
| `X-Content-Type-Options: nosniff` | Browsers use files only as the type the server says they are. |
| `Referrer-Policy: strict-origin-when-cross-origin` | Other sites (WhatsApp, Instagram) see only the site's address, not the full page path. |
| `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()` | The site can't ask for the camera, microphone, location or payments. |
| `Strict-Transport-Security: max-age=63072000; includeSubDomains` | Browsers always use HTTPS. |

Google Analytics (see [analytics.md](analytics.md)) loads a script from Google; the policy doesn't restrict scripts, so it needs no change here.

If a new feature needs something these block (for example embedding the site in another page, or asking for location), change the header here first.

## Accounts

The real risk is the accounts, not the code: GitHub, Vercel, and their email. Keep two-factor authentication on, and give repo or dashboard access only to people who need it.

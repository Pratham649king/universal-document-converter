# Privacy

## Product promise

When a tool is marked **local processing**, the file content is not uploaded to our servers as part of that conversion.

## Guest mode (default)

- All **SUPPORTED** conversion tools work without an account.
- No server-side guest profile.
- Optional non-sensitive image defaults may live in **localStorage** on the device (no filenames or file bytes).

## Optional accounts

Stored with user consent when Supabase is configured:

| Stored | Not stored |
|--------|------------|
| Email (auth provider) | Converted files |
| Optional display name | Original filenames |
| Language preference | Document text / extracted content |
| Image tool defaults | Passwords |
| Favorite tool ids | Document metadata from files (title, author) |
| Conversion metadata (formats, buckets, timing, success) | Marketing list (unless separately opted in) |

Conversion history shows labels like “PDF to PNG · Completed · Today” — never `passport.pdf`.

## Local processing flow

```
User file → Browser memory → Conversion engine → Download blob
```

## Server processing (future)

Explicit disclosure before upload, short retention, no training on user documents.

## Analytics

Off by default (`NEXT_PUBLIC_ANALYTICS_ENABLED`). No filenames, content, or fingerprinting. See `packages/analytics`.

## Cookies / auth

Supabase Auth may set session cookies when accounts are enabled. Essential only in V1.

## Export & deletion

Signed-in users can download JSON of stored account metadata and clear history or delete `public` table rows. Full auth user deletion needs production server verification — see `docs/DEPLOYMENT.md`.

## Legal

Public copy: `/privacy`. Operator detail in this file; final legal review before launch.

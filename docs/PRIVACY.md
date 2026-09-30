# Privacy

## Local / browser conversions

When a tool states **processed on your device**, file bytes are not uploaded for that conversion. Guest use does not require an account.

Step 10 verification: Playwright checks that merge-PDF conversion does not POST `%PDF` document bodies; analytics remain off unless explicitly enabled.

## File validation (browser)

Before conversion, files are inspected locally (`@udc/file-inspector`): size cap (200 MB default), magic-byte format detection, and rejection of extension/MIME mismatches that indicate spoofing.

## What Supabase stores (optional accounts)

| Data | Purpose |
|------|-----------|
| Email (auth) | Sign-in |
| Profile | Optional display name, language preference |
| Preferences | Image tool defaults |
| Favorites | Tool IDs you starred |
| Conversion history | Metadata only: tool id, format categories, size bucket, optional page bucket, duration, success, engine |

## What we never store in Supabase

- Converted files or raw bytes
- Original filenames
- Extracted document text
- Passwords (from documents or otherwise)
- Document titles/authors from your files
- Access or refresh tokens in export files

## Conversion metadata

History rows look like “Merge PDF · Completed · Today” — not `report.pdf`. The app blocks forbidden fields before insert (`@udc/account-core`).

## Export my data

Signed-in users can download JSON (schema version + timestamp) containing profile, preferences, favorites, and history metadata. Generated in the browser from data the user is allowed to read via RLS. Filename format: `udc-account-export-YYYY-MM-DD.json` (no document names).

## Clear history

Deletes **only** `conversion_events` for the signed-in user (`user_id` from session). Requires confirmation. Does not delete profile or auth.

## Delete stored account data

Removes profile, preferences, favorites, and history for the signed-in user in one database transaction (`delete_own_account_data()` RPC using `auth.uid()`). Does **not** delete the auth user; you can sign in again.

## Delete entire account

Requires the **delete-account** Edge Function (server-side). Identity comes from the verified JWT only; service role never ships to the browser. Deletes `auth.users`; public rows cascade via foreign keys.

## Retention

Data remains until you delete it or delete your account. No automatic marketing list from signup.

## Guests

No server-side profile. Optional non-sensitive image prefs may live in browser `localStorage` only.

## Legal

Public summary: `/privacy`. Final legal review may be required before launch marketing claims.

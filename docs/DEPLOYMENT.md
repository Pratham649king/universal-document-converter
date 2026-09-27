# Deployment

## Target platforms

Portable Next.js deployment:

- **Vercel** (default documented path)
- **Cloudflare Pages** (compatible with static export adjustments if needed)
- **Docker** (optional later)

No vendor lock-in for conversion logic (all client-side for V1 local tools).

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical site URL for metadata |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | No | `false` default in V1 |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Optional accounts; guest mode if unset |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Browser-safe anon key only |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Edge Functions / admin — **never** `NEXT_PUBLIC_` |

Guest conversions work with no Supabase variables. Apply `supabase/migrations/*` before enabling accounts in production.

### Account deletion (production)

1. Client deletes `public` rows (RLS).
2. Edge Function with service role deletes `auth.users` — verify end-to-end before marketing “full deletion”.

## Build commands

```bash
pnpm install
pnpm build
```

Output: `apps/web/.next` (standard Next.js).

## Pre-deploy checklist

- [ ] `pnpm typecheck` PASS
- [ ] `pnpm lint` PASS
- [ ] `pnpm test` PASS
- [ ] `pnpm build` PASS
- [ ] `SUPPORTED_FORMATS.md` matches indexed routes
- [ ] Security headers configured in `next.config`
- [ ] robots.txt + sitemap.xml generated

## Security headers (apps/web)

- `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- CSP: strict enough to block inline injection; allow wasm/workers as needed

## Post-deploy smoke

1. Load homepage HTTPS
2. Run merge-pdf and jpg-to-pdf in production
3. View sitemap.xml and robots.txt
4. Check meta tags on one tool page
5. Mobile layout check
6. Browser console: no critical errors

## Authorization stop

If deploy requires provider login, stop and document:

- Which account (Vercel/GitHub/etc.)
- What the user must approve
- Commands to run immediately after auth

## Observability (Step 11)

- Web Vitals reporting (privacy-safe)
- Error boundary logging without document content
- Uptime check on homepage (external, free tier)

/**
 * Platform-injected API keys (sb_secret_* / sb_publishable_*).
 * Logic mirrors packages/account-core/src/hosted-api-keys.ts — keep in sync.
 */

function parseJsonRecord(raw: string | undefined): Record<string, string> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string" && v.length > 0) out[k] = v;
    }
    return Object.keys(out).length ? out : null;
  } catch {
    return null;
  }
}

function pickNamedKey(
  map: Record<string, string>,
  configuredName: string | undefined,
  documentedDefaultName: string,
): string | null {
  if (configuredName && map[configuredName]) return map[configuredName];
  if (map[documentedDefaultName]) return map[documentedDefaultName];
  const first = Object.values(map)[0];
  return first ?? null;
}

export function resolveSecretApiKey(): string | null {
  const map = parseJsonRecord(Deno.env.get("SUPABASE_SECRET_KEYS"));
  if (map) {
    const key = pickNamedKey(
      map,
      Deno.env.get("SUPABASE_SECRET_KEY_NAME")?.trim(),
      "default",
    );
    if (key) return key;
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? null;
}

export function resolvePublishableApiKey(): string | null {
  const map = parseJsonRecord(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"));
  if (map) {
    const key = pickNamedKey(
      map,
      Deno.env.get("SUPABASE_PUBLISHABLE_KEY_NAME")?.trim(),
      "default",
    );
    if (key) return key;
  }
  return Deno.env.get("SUPABASE_ANON_KEY") ?? null;
}

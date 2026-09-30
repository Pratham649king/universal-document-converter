/**
 * Hosted Supabase Edge Function API key resolution (platform-injected env).
 * Mirror logic in supabase/functions/delete-account/keys.ts — keep in sync.
 */

export type EnvGetter = (name: string) => string | undefined;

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

/**
 * Modern hosted secret keys (`sb_secret_*`) from SUPABASE_SECRET_KEYS JSON.
 * Legacy fallback: SUPABASE_SERVICE_ROLE_KEY (JWT service_role).
 */
export function resolveSecretApiKeyFromEnv(getEnv: EnvGetter): string | null {
  const map = parseJsonRecord(getEnv("SUPABASE_SECRET_KEYS"));
  if (map) {
    const key = pickNamedKey(
      map,
      getEnv("SUPABASE_SECRET_KEY_NAME")?.trim(),
      "default",
    );
    if (key) return key;
  }
  return getEnv("SUPABASE_SERVICE_ROLE_KEY") ?? null;
}

/**
 * Publishable key for user-scoped clients (`getUser` with session JWT).
 * Legacy fallback: SUPABASE_ANON_KEY.
 */
export function resolvePublishableApiKeyFromEnv(getEnv: EnvGetter): string | null {
  const map = parseJsonRecord(getEnv("SUPABASE_PUBLISHABLE_KEYS"));
  if (map) {
    const key = pickNamedKey(
      map,
      getEnv("SUPABASE_PUBLISHABLE_KEY_NAME")?.trim(),
      "default",
    );
    if (key) return key;
  }
  return getEnv("SUPABASE_ANON_KEY") ?? null;
}

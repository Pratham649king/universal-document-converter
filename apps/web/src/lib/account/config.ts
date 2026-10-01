function trimEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

/** Prefer Supabase publishable key; legacy anon JWT fallback. */
export function getPublicSupabaseKey(): string | undefined {
  return (
    trimEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ??
    trimEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  );
}

export function isAccountBackendConfigured(): boolean {
  const url = trimEnv("NEXT_PUBLIC_SUPABASE_URL");
  return Boolean(url && getPublicSupabaseKey());
}

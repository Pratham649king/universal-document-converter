import { getPublicSupabaseKey, isAccountBackendConfigured } from "./config";
import { NoopAccountRepository } from "./noop-repository";
import type { AccountRepository } from "./types";

let supabaseClientPromise: ReturnType<typeof loadSupabaseClient> | null = null;

async function loadSupabaseClient() {
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const publicKey = getPublicSupabaseKey()!;
  return createClient(url, publicKey);
}

function getSupabaseClientLazy() {
  if (!supabaseClientPromise) {
    supabaseClientPromise = loadSupabaseClient();
  }
  return supabaseClientPromise;
}

export async function getSupabaseBrowserClient() {
  if (!isAccountBackendConfigured()) return null;
  return getSupabaseClientLazy();
}

export async function createAccountRepository(): Promise<AccountRepository> {
  if (!isAccountBackendConfigured()) {
    return new NoopAccountRepository();
  }
  const client = await getSupabaseBrowserClient();
  if (!client) return new NoopAccountRepository();
  const { SupabaseAccountRepository } = await import("./supabase-repository");
  return new SupabaseAccountRepository(client);
}

import { afterEach, describe, expect, it } from "vitest";
import { getPublicSupabaseKey, isAccountBackendConfigured } from "./config";

const ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

function clearSupabasePublicEnv() {
  for (const key of ENV_KEYS) {
    delete process.env[key];
  }
}

describe("getPublicSupabaseKey", () => {
  afterEach(() => clearSupabasePublicEnv());

  it("returns publishable key when only publishable is set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    expect(getPublicSupabaseKey()).toBe("sb_publishable_test");
  });

  it("returns legacy anon key when only anon is set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "legacy_anon_test";
    expect(getPublicSupabaseKey()).toBe("legacy_anon_test");
  });

  it("prefers publishable when both are set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "legacy_anon_test";
    expect(getPublicSupabaseKey()).toBe("sb_publishable_test");
  });

  it("falls back to anon when publishable is whitespace-only", () => {
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "   ";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "legacy_anon_test";
    expect(getPublicSupabaseKey()).toBe("legacy_anon_test");
  });

  it("returns undefined when neither is configured", () => {
    expect(getPublicSupabaseKey()).toBeUndefined();
  });
});

describe("isAccountBackendConfigured", () => {
  afterEach(() => clearSupabasePublicEnv());

  it("is true when URL and publishable key are set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    expect(isAccountBackendConfigured()).toBe(true);
  });

  it("is false when URL is missing", () => {
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    expect(isAccountBackendConfigured()).toBe(false);
  });
});

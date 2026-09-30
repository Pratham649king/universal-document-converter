import { describe, expect, it } from "vitest";
import {
  resolvePublishableApiKeyFromEnv,
  resolveSecretApiKeyFromEnv,
} from "./hosted-api-keys.js";

describe("resolveSecretApiKeyFromEnv", () => {
  it("reads default name from SUPABASE_SECRET_KEYS JSON", () => {
    const key = resolveSecretApiKeyFromEnv((name) => {
      if (name === "SUPABASE_SECRET_KEYS") {
        return JSON.stringify({ default: "sb_secret_test_abc" });
      }
      return undefined;
    });
    expect(key).toBe("sb_secret_test_abc");
  });

  it("honors SUPABASE_SECRET_KEY_NAME when set", () => {
    const key = resolveSecretApiKeyFromEnv((name) => {
      if (name === "SUPABASE_SECRET_KEYS") {
        return JSON.stringify({
          default: "sb_secret_default",
          billing: "sb_secret_billing",
        });
      }
      if (name === "SUPABASE_SECRET_KEY_NAME") return "billing";
      return undefined;
    });
    expect(key).toBe("sb_secret_billing");
  });

  it("falls back to legacy SUPABASE_SERVICE_ROLE_KEY", () => {
    const key = resolveSecretApiKeyFromEnv((name) => {
      if (name === "SUPABASE_SERVICE_ROLE_KEY") return "legacy-jwt-service-role";
      return undefined;
    });
    expect(key).toBe("legacy-jwt-service-role");
  });

  it("prefers hosted secret keys over legacy when both exist", () => {
    const key = resolveSecretApiKeyFromEnv((name) => {
      if (name === "SUPABASE_SECRET_KEYS") {
        return JSON.stringify({ default: "sb_secret_new" });
      }
      if (name === "SUPABASE_SERVICE_ROLE_KEY") return "legacy";
      return undefined;
    });
    expect(key).toBe("sb_secret_new");
  });
});

describe("resolvePublishableApiKeyFromEnv", () => {
  it("reads publishable default for user client", () => {
    const key = resolvePublishableApiKeyFromEnv((name) => {
      if (name === "SUPABASE_PUBLISHABLE_KEYS") {
        return JSON.stringify({ default: "sb_publishable_test" });
      }
      return undefined;
    });
    expect(key).toBe("sb_publishable_test");
  });

  it("falls back to SUPABASE_ANON_KEY", () => {
    expect(
      resolvePublishableApiKeyFromEnv((n) =>
        n === "SUPABASE_ANON_KEY" ? "anon-legacy" : undefined,
      ),
    ).toBe("anon-legacy");
  });
});

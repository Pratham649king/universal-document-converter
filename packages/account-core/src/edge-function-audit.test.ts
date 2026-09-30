import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const edgePath = join(root, "supabase", "functions", "delete-account", "index.ts");

describe("delete-account Edge Function security audit", () => {
  const source = readFileSync(edgePath, "utf8");

  it("uses verified JWT for identity only", () => {
    expect(source).toMatch(/getUser\(jwt\)/);
    expect(source).toMatch(/const targetUserId = user\.id/);
    expect(source).not.toMatch(/req\.json\(/);
    expect(source).not.toMatch(/URLSearchParams/);
    expect(source).not.toMatch(/req\.headers\.get\(["']x-user-id/i);
  });

  it("rejects missing or malformed Bearer authorization", () => {
    expect(source).toMatch(/startsWith\("Bearer "\)/);
    expect(source).toMatch(/slice\("Bearer "\.length\)/);
    expect(source).toMatch(/if \(!jwt\)/);
  });

  it("uses hosted SUPABASE_SECRET_KEYS with legacy fallback", () => {
    const keysSource = readFileSync(
      join(root, "supabase", "functions", "delete-account", "keys.ts"),
      "utf8",
    );
    expect(keysSource).toMatch(/SUPABASE_SECRET_KEYS/);
    expect(keysSource).toMatch(/JSON\.parse/);
    expect(keysSource).toMatch(/SUPABASE_SERVICE_ROLE_KEY/);
    expect(keysSource).not.toMatch(/Deno\.env\.get\(SUPABASE_SECRET_KEYS/);
    expect(source).toMatch(/resolveSecretApiKey/);
    expect(source).not.toMatch(/NEXT_PUBLIC/);
    expect(source).not.toMatch(/console\.(log|debug|info|warn|error)/);
  });

  it("allows only POST for deletion and OPTIONS for preflight", () => {
    expect(source).toMatch(/req\.method === "OPTIONS"/);
    expect(source).toMatch(/req\.method !== "POST"/);
    expect(source).not.toMatch(/req\.method === "GET"/);
    expect(source).not.toMatch(/req\.method === "DELETE"/);
  });

  it("does not use wildcard CORS", () => {
    expect(source).not.toMatch(/Access-Control-Allow-Origin": "\*"/);
    expect(source).not.toMatch(/Allow-Origin.*\*/);
  });

  it("supports localhost and APP_ORIGIN allowlist", () => {
    expect(source).toMatch(/localhost:3000/);
    expect(source).toMatch(/APP_ORIGIN/);
    expect(source).toMatch(/isOriginAllowed/);
  });

  it("returns generic errors without leaking internals", () => {
    expect(source).toMatch(/error: "Account deletion failed"/);
    expect(source).not.toMatch(/json\(req,\s*\{[^}]*deleteError/);
    expect(source).not.toMatch(/JSON\.stringify\(deleteError/);
    expect(source).not.toMatch(/console\.(log|debug|info|warn|error)/);
  });

  it("handles already-deleted user idempotently", () => {
    expect(source).toMatch(/isUserAlreadyDeletedError/);
  });
});

describe("FK cascade audit (delete auth.users)", () => {
  const schema = readFileSync(
    join(root, "supabase", "migrations", "20250927120000_account_schema.sql"),
    "utf8",
  );

  for (const table of [
    "profiles",
    "user_preferences",
    "favorite_tools",
    "conversion_events",
  ]) {
    it(`${table} cascades on auth.users delete`, () => {
      expect(schema).toMatch(
        new RegExp(
          `public\\.${table}[\\s\\S]*references auth\\.users \\(id\\) on delete cascade`,
          "i",
        ),
      );
    });
  }
});

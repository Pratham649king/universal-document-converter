import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

describe("account lifecycle security (static)", () => {
  it("delete_own_account_data RPC uses auth.uid() only", () => {
    const sql = readFileSync(
      join(root, "supabase", "migrations", "20250927150000_delete_own_account_data_rpc.sql"),
      "utf8",
    );
    expect(sql).toMatch(/auth\.uid\(\)/i);
    expect(sql).not.toMatch(/create or replace function public\.delete_own_account_data\(\s*uuid/i);
    expect(sql).toMatch(/grant execute on function public\.delete_own_account_data\(\) to authenticated/i);
  });

  it("delete-account Edge Function derives user from JWT not body", () => {
    const ts = readFileSync(
      join(root, "supabase", "functions", "delete-account", "index.ts"),
      "utf8",
    );
    expect(ts).toMatch(/getUser\(/);
    expect(ts).toMatch(/deleteUser\(targetUserId\)/);
    expect(ts).not.toMatch(/req\.json\(/);
    expect(ts).not.toMatch(/Access-Control-Allow-Origin": "\*"/);
    expect(ts).not.toMatch(/SERVICE_ROLE.*NEXT_PUBLIC/i);
    expect(ts).toMatch(/resolveSecretApiKey/);
  });

  it("web repository does not send user_id to delete-account", () => {
    const repo = readFileSync(
      join(root, "apps", "web", "src", "lib", "account", "supabase-repository.ts"),
      "utf8",
    );
    expect(repo).toMatch(/delete_own_account_data/);
    expect(repo).toMatch(/functions\/v1\/delete-account/);
    expect(repo).not.toMatch(/deleteEntireAccount[\s\S]*user_id/i);
  });
});

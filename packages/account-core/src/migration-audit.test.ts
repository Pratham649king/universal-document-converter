import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const schemaSql = readFileSync(
  join(root, "supabase", "migrations", "20250927120000_account_schema.sql"),
  "utf8",
);
const grantSql = readFileSync(
  join(root, "supabase", "migrations", "20250927140000_grant_account_table_privileges.sql"),
  "utf8",
);

const ACCOUNT_TABLES = [
  "profiles",
  "user_preferences",
  "favorite_tools",
  "conversion_events",
] as const;

describe("Supabase migration security audit (static)", () => {
  it("enables RLS on all account tables", () => {
    for (const table of ACCOUNT_TABLES) {
      expect(schemaSql).toMatch(
        new RegExp(`alter table public\\.${table} enable row level security`, "i"),
      );
    }
  });

  it("uses auth.uid() = user_id on every policy", () => {
    const policies = schemaSql.match(/create policy[\s\S]*?;/gi) ?? [];
    expect(policies.length).toBeGreaterThanOrEqual(12);
    for (const policy of policies) {
      expect(policy).toMatch(/auth\.uid\(\)\s*=\s*user_id/i);
    }
  });

  it("does not grant account tables to anon", () => {
    expect(grantSql.toLowerCase()).not.toMatch(/\bto\s+anon\b/);
  });

  it("grants DML to authenticated only on account tables", () => {
    for (const table of ACCOUNT_TABLES) {
      expect(grantSql).toMatch(
        new RegExp(
          `grant select, insert, update, delete on table public\\.${table} to authenticated`,
          "i",
        ),
      );
    }
  });

  it("defines atomic delete_own_account_data for stored data removal", () => {
    const rpcSql = readFileSync(
      join(root, "supabase", "migrations", "20250927150000_delete_own_account_data_rpc.sql"),
      "utf8",
    );
    expect(rpcSql).toMatch(/delete_own_account_data/i);
    expect(rpcSql).toMatch(/auth\.uid\(\)/i);
  });

  it("conversion_events schema excludes document content columns", () => {
    const forbidden = [
      "filename",
      "file_name",
      "document_text",
      "extracted_text",
      "password",
      "content",
      "blob",
      "file_hash",
    ];
    const createBlock = schemaSql.match(
      /create table if not exists public\.conversion_events[\s\S]*?\);/i,
    )?.[0];
    expect(createBlock).toBeTruthy();
    for (const col of forbidden) {
      expect(createBlock!.toLowerCase()).not.toContain(col);
    }
  });
});

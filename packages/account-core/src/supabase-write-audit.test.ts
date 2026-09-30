import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { FORBIDDEN_CONVERSION_EVENT_KEYS } from "./conversion-event.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const repoTs = readFileSync(
  join(root, "apps", "web", "src", "lib", "account", "supabase-repository.ts"),
  "utf8",
);

describe("Supabase repository write audit (static)", () => {
  it("recordConversionEvent insert uses only safe column names", () => {
    const block = repoTs.match(
      /recordConversionEvent[\s\S]*?\.insert\(\{([\s\S]*?)\}\)/,
    )?.[1];
    expect(block).toBeTruthy();
    const keys = [...block!.matchAll(/(\w+):/g)]
      .map((m) => m[1])
      .filter((k): k is string => typeof k === "string");
    const allowed = new Set([
      "user_id",
      "tool_id",
      "input_format",
      "output_format",
      "size_bucket",
      "page_count_bucket",
      "duration_ms",
      "success",
      "engine",
    ]);
    for (const key of keys) {
      expect(allowed.has(key)).toBe(true);
    }
    for (const forbidden of FORBIDDEN_CONVERSION_EVENT_KEYS) {
      expect(keys).not.toContain(forbidden);
    }
  });

  it("clearConversionHistory scopes delete to session user", () => {
    const block = repoTs.match(
      /clearConversionHistory[\s\S]*?\.delete\(\)[\s\S]*?;/,
    )?.[0];
    expect(block).toMatch(/getSessionUserId/);
    expect(block).toMatch(/\.eq\("user_id", userId\)/);
  });

  it("does not reference service role in web repository", () => {
    expect(repoTs.toLowerCase()).not.toContain("service_role");
    expect(repoTs).not.toMatch(/SUPABASE_SERVICE_ROLE/);
  });
});
